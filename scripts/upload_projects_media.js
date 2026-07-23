#!/usr/bin/env node
import fs from "fs/promises";
import path from "path";
import { createClient } from "@supabase/supabase-js";
import mime from "mime";

const SUPABASE_URL = process.env.SUPABASE_URL || "http://localhost:54321";
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SERVICE_ROLE_KEY;

if (!SERVICE_ROLE_KEY) {
    console.error("Missing SERVICE_ROLE_KEY environment variable (or SUPABASE_SERVICE_ROLE_KEY)");
    process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

const projectsDir = path.join(process.cwd(), "data", "images", "projects");

function normalizeName(s) {
    if (!s) return "";
    return String(s)
        .toLowerCase()
        .normalize("NFKD")
        .replace(/\p{Diacritic}/gu, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
}

function inferType(filename) {
    const n = filename.toLowerCase();
    if (n.includes("thumb")) return "thumb";
    if (n.includes("screenshot") || n.includes("screen")) return "screenshot";
    if (n.endsWith(".mp4") || n.endsWith(".webm") || n.endsWith(".mov")) return "video";
    return "image";
}

const STORAGE_BUCKET = "projects-media";

async function run() {
    console.log("Scanning", projectsDir);
    let entries;
    try {
        entries = await fs.readdir(projectsDir, { withFileTypes: true });
    } catch (err) {
        console.error("Cannot read projects images directory:", err.message);
        process.exit(1);
    }

    const folders = entries.filter((e) => e.isDirectory()).map((d) => d.name);
    if (folders.length === 0) {
        console.log("No project image folders found under", projectsDir);
        return;
    }

    console.log("Found folders:", folders.join(", "));

    // Fetch projects from DB
    const { data: projects, error: projErr } = await supabase.from("projects").select("id, name, slug");
    if (projErr) {
        console.error("Error fetching projects from DB:", projErr.message || projErr);
        process.exit(1);
    }

    // Build name map (normalize both name and slug, and keep a slug->project map)
    const map = new Map();
    const mapBySlug = new Map();
    for (const project of projects) {
        const nameEn =
            project.name && (project.name.en || project.name["en"]) ? project.name.en || project.name["en"] : null;
        const normByName = normalizeName(nameEn || "");
        const normBySlug = normalizeName(project.slug || "");
        if (normByName) map.set(normByName, project);
        if (normBySlug) map.set(normBySlug, project);
        if (project.slug) mapBySlug.set(String(project.slug), project);
    }

    const summary = [];

    for (const folder of folders) {
        const folderSlug = folder; // use folder name as slug
        const normFolder = normalizeName(folderSlug);
        let project = map.get(normFolder);
        // try direct slug lookup if not found
        if (!project && mapBySlug.has(folderSlug)) {
            project = mapBySlug.get(folderSlug);
        }

        if (!project) {
            console.warn(`No matching project found for folder '${folderSlug}' (normalized: ${normFolder}).`);
            console.warn("Projects available in DB (slug list):", Array.from(mapBySlug.keys()).join(", "));
            console.warn(
                "You can either rename the folder to match a project slug, add a mapping file, or create the project first. Skipping."
            );
            continue;
        }

        console.log(`Processing folder '${folderSlug}' -> project id=${project.id}`);

        const folderPath = path.join(projectsDir, folder);
        const files = await fs.readdir(folderPath, { withFileTypes: true });
        let filesCount = 0;

        for (const file of files) {
            if (!file.isFile()) continue;
            const localPath = path.join(folderPath, file.name);
            const destPath = `${folderSlug}/${file.name}`;
            const buffer = await fs.readFile(localPath);
            const contentType = mime.getType(file.name) || "application/octet-stream";

            console.log("Uploading", file.name, "to", destPath);
            const { data: upFile, error: upErr } = await supabase.storage
                .from(STORAGE_BUCKET)
                .upload(destPath, buffer, { contentType, upsert: true });
            if (upErr) {
                console.error("Upload failed for", destPath, upErr.message || upErr);
                continue;
            }

            // Insert or update media row
            const mtype = inferType(file.name);

            // First, check if media already exists for this project and path
            const { data: existingMedia } = await supabase
                .from("media")
                .select("id")
                .eq("project_id", project.id)
                .eq("path", destPath)
                .single();

            if (existingMedia) {
                // Update existing media
                const { error: updateErr } = await supabase
                    .from("media")
                    .update({
                        bucket: STORAGE_BUCKET,
                        filename: file.name,
                        mime: contentType,
                        size: buffer.length,
                        type: mtype,
                        is_public: true,
                        created_at: new Date().toISOString(),
                    })
                    .eq("id", existingMedia.id);

                if (updateErr) {
                    console.warn("Failed to update media row for", destPath, updateErr.message || updateErr);
                } else {
                    console.log("Updated media row for", destPath);
                }
            } else {
                // Insert new media
                const { error: insertErr } = await supabase.from("media").insert([
                    {
                        project_id: project.id,
                        bucket: STORAGE_BUCKET,
                        path: destPath,
                        filename: file.name,
                        mime: contentType,
                        size: buffer.length,
                        type: mtype,
                        is_public: true,
                    },
                ]);

                if (insertErr) {
                    console.warn("Failed to insert media row for", destPath, insertErr.message || insertErr);
                } else {
                    console.log("Inserted media row for", destPath);
                }
            }

            filesCount++;
        }

        summary.push({ projectId: project.id, slug: folderSlug, filesCount });
    }

    console.log("Done. Summary:");
    console.table(summary);
}

run().catch((err) => {
    console.error("Uploader error", err);
    process.exit(1);
});
