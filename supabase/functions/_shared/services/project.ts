import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.49.4/dist/module/index.d.ts";
import { Database } from "../types/database.types.ts";
import { fetchProjectThumb } from "./media.ts";
import { publicClient } from "../servers/publicClient.ts";
import { serviceClient } from "../servers/serviceClient.ts";
import { buildETag } from "../utils.ts";

const PROJECT_TABLE = "projects";
type Project = Database["public"]["Tables"]["projects"]["Row"];

/**
 * Main entry point: routes to specific function based on params.
 * Use this in your handler.
 */
export async function getProjects(
    params: {
        slug?: string;
        id?: string;
        limit?: number;
        offset?: number;
    } = { limit: 20, offset: 0 },
) {
    if (params.slug) {
        return await getProjectBySlug(params.slug);
    }
    if (params.id) {
        return await getProjectById(params.id);
    }
    return await getProjectsList({
        limit: params.limit ?? 20,
        offset: params.offset ?? 0,
    });
}

/**
 * Fetch a single project by slug.
 * Returns array with one project for consistency with list API.
 */
export async function getProjectBySlug(slug: string) {
    try {
        const supabase: SupabaseClient = publicClient;

        const { data: rows, error } = await supabase.from(PROJECT_TABLE).select("*").eq("slug", slug).limit(1);

        if (error) throw error;

        const projectRow = (rows && rows[0]) || null;
        if (!projectRow) {
            return {
                projects: [],
                meta: { total: 0, etag: null, contentUpdatedAt: null },
            };
        }

        const thumb = await fetchProjectThumb(supabase, projectRow.id);
        const dto = mapProjectRowToDTO(projectRow as Project, thumb);

        const contentUpdatedAt = projectRow.updated_at || (thumb && thumb.updatedAt) || null;
        const etag = buildETag(contentUpdatedAt, 1);

        return {
            data: [dto],
            meta: { total: 1, etag, contentUpdatedAt },
        };
    } catch (error) {
        console.error(error);
        throw error;
    }
}

/**
 * Fetch a single project by id.
 * Returns array with one project for consistency with list API.
 */
export async function getProjectById(id: string) {
    try {
        const supabase: SupabaseClient = publicClient;

        const { data: rows, error } = await supabase.from(PROJECT_TABLE).select("*").eq("id", id).limit(1);

        if (error) throw error;

        const projectRow = (rows && rows[0]) || null;
        if (!projectRow) {
            return {
                projects: [],
                meta: { total: 0, etag: null, contentUpdatedAt: null },
            };
        }

        const thumb = await fetchProjectThumb(supabase, projectRow.id);
        const dto = mapProjectRowToDTO(projectRow as Project, thumb);

        const contentUpdatedAt = projectRow.updated_at || (thumb && thumb.updatedAt) || null;
        const etag = buildETag(contentUpdatedAt, 1);

        return {
            data: [dto],
            meta: { total: 1, etag, contentUpdatedAt },
        };
    } catch (error) {
        console.error(error);
        throw error;
    }
}

/**
 * Fetch a paginated list of projects.
 * Each project includes thumb if available.
 */
export async function getProjectsList(params: { limit: number; offset: number }) {
    try {
        const supabase: SupabaseClient = publicClient;
        const { limit, offset } = params;

        const {
            data: rows,
            error,
            count,
        } = await supabase
            .from(PROJECT_TABLE)
            .select("*", { count: "exact" })
            .order("favorite", { ascending: false })
            .order("updated_at", { ascending: true })
            .limit(limit)
            .range(offset, offset + limit - 1);

        if (error) throw error;

        const projectRows: Project[] = (rows || []) as Project[];

        // Fetch thumbs and map to DTOs
        const projects = [];
        let maxUpdatedAt: string | null = null;

        for (const p of projectRows) {
            const thumb = await fetchProjectThumb(supabase, p.id);
            const dto = mapProjectRowToDTO(p, thumb);
            projects.push(dto);

            // Track max updated_at for content versioning
            const candidates = [p.updated_at?.toString() || null, thumb?.updatedAt || null].filter(Boolean) as string[];
            for (const c of candidates) {
                if (!maxUpdatedAt || new Date(c) > new Date(maxUpdatedAt)) {
                    maxUpdatedAt = c;
                }
            }
        }

        const contentUpdatedAt = maxUpdatedAt;
        const etag = buildETag(contentUpdatedAt, projects.length);

        return {
            data: projects,
            meta: { total: count ?? projects.length, etag, contentUpdatedAt },
        };
    } catch (error) {
        console.error(error);
        throw error;
    }
}

export async function createProject(project) {
    const supabase: SupabaseClient = serviceClient; // service role bypasses RLS

    const { data, error } = await supabase.from("projects").insert(project).select();

    return data;
}

/**
 * Pure mapper: convert a project DB row + optional processed thumb into a ProjectDTO.
 * thumbParam is an object from getMediaFile(...) or null.
 */
export function mapProjectRowToDTO(
    projectRow: Project,
    thumbParam: {
        id: string;
        mime: string | null;
        publicUrl: string | null;
        altText: string | null;
    } | null = null,
) {
    return {
        id: projectRow.id,
        slug: projectRow.slug,
        name: projectRow.name ?? null,
        description: projectRow.description ?? null,
        type: projectRow.type ?? null,
        githubUrl: projectRow.github_url ?? null,
        liveUrl: projectRow.live_url ?? null,
        favorite: projectRow.favorite ?? false,
        roles: projectRow.roles ?? null,
        features: projectRow.features ?? null,
        results: projectRow.results ?? null,
        technologies: projectRow.technologies ?? null,
        stack: projectRow.stack ?? null,
        thumb: thumbParam
            ? {
                  id: thumbParam.id,
                  mime: thumbParam.mime,
                  publicUrl: thumbParam.publicUrl,
                  altText: thumbParam.altText,
              }
            : null,
        updatedAt: projectRow.updated_at ? new Date(projectRow.updated_at).toISOString() : null,
    };
}
