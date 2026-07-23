import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.49.4/dist/module/index.d.ts";
import { Database } from "../types/database.types.ts";
import { publicClient } from "../servers/publicClient.ts";
import { buildETag, getMaxUpdatedAt } from "../utils.ts";

type MediaRow = Database["public"]["Tables"]["media"]["Row"];
const MEDIA_TABLE = "media";
const PROJECT_TABLE = "projects";

/**
 * Main entry point: fetch media for a project by slug.
 * Excludes thumb-type media (used for carousel).
 * Use this in your handler.
 */
export async function getMediaForProject(slug: string) {
    try {
        const supabase: SupabaseClient = publicClient;

        // First, get the project
        const project = await fetchProjectBySlug(supabase, slug);
        if (!project) {
            return {
                media: [],
                meta: {
                    projectId: null,
                    projectSlug: slug,
                    total: 0,
                    etag: null,
                    contentUpdatedAt: null,
                },
            };
        }

        // Fetch media rows (excluding thumb)
        const mediaRows = await fetchMediaByProjectId(supabase, project.id, {
            excludeType: "thumb",
        });

        // Map to DTOs with public URLs
        const mediaFiles = mapMediaRowsToDTOs(supabase, mediaRows);

        // Calculate content version
        const timestamps = mediaRows.map((m) => m.created_at);
        const contentUpdatedAt = getMaxUpdatedAt(timestamps);
        const etag = buildETag(contentUpdatedAt, mediaFiles.length);

        return {
            data: mediaFiles,
            meta: {
                projectId: project.id,
                projectSlug: project.slug,
                total: mediaFiles.length,
                etag,
                contentUpdatedAt,
            },
        };
    } catch (error) {
        console.error(error);
        throw error;
    }
}

/**
 * Fetch a project by slug.
 * Returns project row or null if not found.
 */
async function fetchProjectBySlug(supabase: SupabaseClient, slug: string) {
    const { data: rows, error } = await supabase
        .from(PROJECT_TABLE)
        .select("id, slug")
        .eq("slug", slug)
        .limit(1);

    if (error) throw error;

    return (rows && rows[0]) || null;
}

/**
 * Fetch media rows for a project.
 * Optionally exclude specific media types (e.g., thumb).
 */
async function fetchMediaByProjectId(
    supabase: SupabaseClient,
    projectId: string,
    options: { excludeType?: string } = {},
): Promise<MediaRow[]> {
    let query = supabase
        .from(MEDIA_TABLE)
        .select("*")
        .eq("project_id", projectId)
        .order("order", { ascending: true });

    if (options.excludeType) {
        query = query.neq("type", options.excludeType);
    }

    const { data: mediaRows, error } = await query;

    if (error) throw error;

    return (mediaRows || []) as MediaRow[];
}

/**
 * Map media rows to DTOs with public URLs.
 */
function mapMediaRowsToDTOs(supabase: SupabaseClient, mediaRows: MediaRow[]) {
    return mediaRows.map((media) => mapMediaRowToDTO(supabase, media));
}

/**
 * Pure mapper: convert a single media row to DTO with public URL.
 */
function mapMediaRowToDTO(supabase: SupabaseClient, mediaRow: MediaRow) {
    try {
        const publicUrl = buildPublicUrl(supabase, mediaRow);
        const formattedUrl = normalizeLocalUrl(publicUrl);

        return {
            id: mediaRow.id,
            mime: mediaRow.mime,
            type: mediaRow.type,
            altText: mediaRow.alt_text,
            publicUrl: formattedUrl,
        };
    } catch (_error) {
        return {
            id: mediaRow.id,
            mime: mediaRow.mime,
            type: mediaRow.type,
            altText: mediaRow.alt_text,
            publicUrl: null,
        };
    }
}

/**
 * Build public URL for a media file using Supabase storage.
 */
function buildPublicUrl(supabase: SupabaseClient, media: MediaRow): string {
    const { data: publicData } = supabase.storage
        .from(media.bucket)
        .getPublicUrl(media.path);

    if (!publicData) throw new Error(`Public URL not found for ${media.path}`);

    return publicData.publicUrl;
}

/**
 * Normalize local development URLs (kong -> localhost).
 */
function normalizeLocalUrl(url?: string | null): string | null {
    if (!url) return null;
    if (!url.startsWith("http://kong:8000")) return url;

    return url.replace("http://kong:8000", "http://localhost:54321");
}

/**
 * Fetch thumb media for a specific project.
 * Returns processed thumb object with publicUrl and metadata, or null if no thumb exists.
 * Used by project service.
 *
 * @param supabase - Supabase client instance
 * @param projectId - UUID of the project
 * @returns Thumb media object or null
 */
export async function fetchProjectThumb(
    supabase: SupabaseClient,
    projectId: string,
) {
    const { data: thumbRows } = await supabase
        .from(MEDIA_TABLE)
        .select("*")
        .eq("project_id", projectId)
        .eq("type", "thumb")
        .limit(1);

    const thumbRow = thumbRows && thumbRows[0] ? thumbRows[0] : undefined;
    if (!thumbRow) return null;

    const mediaFile = mapMediaRowToDTO(supabase, thumbRow as MediaRow);
    return {
        ...mediaFile,
        updatedAt: thumbRow.created_at,
    };
}
