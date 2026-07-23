import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.49.4/dist/module/index.d.ts";
import { Database } from "../types/database.types.ts";
import { publicClient } from "../servers/publicClient.ts";
import { buildETag, getMaxUpdatedAt } from "../utils.ts";

type SiteContent = Database["public"]["Tables"]["site_content"]["Row"];
const SITE_CONTENT_TABLE = "site_content";

/**
 * Main entry point: fetch site content by slug.
 * Returns content grouped by locale.
 * Example: { hero: { 'pt-BR': {...}, 'en': {...} }, meta: {...} }
 * Use this in your handler.
 */
export async function getSiteContentBySlug(slug: string) {
    try {
        const supabase: SupabaseClient = publicClient;

        // Fetch all content rows for this slug
        const contentRows = await fetchContentBySlug(supabase, slug);

        console.log(contentRows);

        if (contentRows.length === 0) {
            return {
                [slug]: {},
                meta: {
                    slug,
                    locales: [],
                    total: 0,
                    etag: null,
                    contentUpdatedAt: null,
                },
            };
        }

        // Group by locale
        const contentByLocale = groupContentByLocale(contentRows);

        // Calculate content version
        const timestamps = contentRows.map((c) => c.updated_at);
        const contentUpdatedAt = getMaxUpdatedAt(timestamps);
        const etag = buildETag(contentUpdatedAt, contentRows.length);

        console.log(JSON.stringify(contentByLocale));

        return {
            data: contentByLocale,
            meta: {
                slug,
                locales: Object.keys(contentByLocale),
                total: contentRows.length,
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
 * Fetch all site content rows for a specific slug.
 */
async function fetchContentBySlug(
    supabase: SupabaseClient,
    slug: string,
): Promise<SiteContent[]> {
    const { data: rows, error } = await supabase
        .from(SITE_CONTENT_TABLE)
        .select("*")
        .eq("slug", slug)
        .order("locale", { ascending: true });

    if (error) throw error;

    return (rows || []) as SiteContent[];
}

/**
 * Group content rows by locale.
 * Returns object like: { 'pt-BR': {...content}, 'en': {...content} }
 */
function groupContentByLocale(
    contentRows: SiteContent[],
): Record<string, unknown> {
    return contentRows.reduce((acc, row) => {
        const obj = {
            content: row.content,
            avatar_url: row.avatar_url,
            links: row.links,
        };
        acc[row.locale] = obj;
        return acc;
    }, {} as Record<string, unknown>);
}
