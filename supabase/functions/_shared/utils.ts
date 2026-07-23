/**
 * Parse query parameters from a Request for common endpoints.
 * Recognizes: slug, id, limit, offset, page.
 * - `slug` and `id` are optional and returned as strings when present.
 * - `limit` is parsed as an integer, defaults to 20 and capped at 100.
 * - `offset` is parsed as an integer, defaults to 0.
 * - `page` is parsed as an integer and translated into offset if provided.
 *
 * Use this in handlers that accept either a single resource (slug/id) or a list.
 */
export function parseQueryParams(req: Request) {
    const url = new URL(req.url);
    const searchParams = url.searchParams;

    const slug = searchParams.get("slug") || undefined;
    const id = searchParams.get("id") || undefined;

    const parseIntSafe = (value: string | null, fallback: number) => {
        if (!value) return fallback;
        const n = Number(value);
        return Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback;
    };

    // Pagination: prefer explicit offset; support page -> offset conversion
    const rawLimit = searchParams.get("limit");
    const rawOffset = searchParams.get("offset");
    const rawPage = searchParams.get("page");

    const DEFAULT_LIMIT = 20;
    const MAX_LIMIT = 100;

    let limit = parseIntSafe(rawLimit, DEFAULT_LIMIT);
    if (limit > MAX_LIMIT) limit = MAX_LIMIT;

    let offset = parseIntSafe(rawOffset, 0);
    if (rawPage) {
        const page = parseIntSafe(rawPage, 0);
        offset = page > 0 ? page * limit : offset;
    }

    return { slug, id, limit, offset } as {
        slug?: string;
        id?: string;
        limit: number;
        offset: number;
    };
}

/**
 * Build a weak ETag from content timestamp and count.
 * Used for client caching and conditional requests.
 *
 * @param contentUpdatedAt - ISO timestamp of last content update
 * @param count - Number of items (for uniqueness in lists)
 * @returns ETag string like `W/"2025-11-07T12:34:56.789Z-5"` or null
 */
export function buildETag(
    contentUpdatedAt: string | null,
    count: number,
): string | null {
    if (!contentUpdatedAt) return null;
    const timestamp = new Date(contentUpdatedAt).toISOString();
    return `W/"${timestamp}-${count}"`;
}

/**
 * Calculate the maximum updated_at timestamp from an array of candidate timestamps.
 * Useful for determining content version across multiple resources.
 *
 * @param timestamps - Array of ISO timestamp strings or null values
 * @returns Most recent timestamp or null if all are null/empty
 */
export function getMaxUpdatedAt(
    timestamps: (string | null | undefined)[],
): string | null {
    const validTimestamps = timestamps.filter(Boolean) as string[];
    if (validTimestamps.length === 0) return null;

    return validTimestamps.reduce((max, current) => {
        return new Date(current) > new Date(max) ? current : max;
    });
}
