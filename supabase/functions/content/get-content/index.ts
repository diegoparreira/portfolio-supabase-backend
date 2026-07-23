import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { errorResponse, jsonResponse } from "../../_shared/response.ts";
import { parseQueryParams } from "../../_shared/utils.ts";
import { getSiteContentBySlug } from "../../_shared/services/siteContent.ts";

Deno.serve(async (req) => {
    if (req.method === "OPTIONS") return jsonResponse(null, 204);
    if (req.method !== "GET") return errorResponse("Method not allowed", 405);

    try {
        const params = parseQueryParams(req);

        if (!params.slug) {
            return errorResponse("Slug is required", 400);
        }

        const result = await getSiteContentBySlug(params.slug);

        return jsonResponse(result);
    } catch (error) {
        console.error(error);
        const err = error instanceof Error ? error.message : String(error);
        return errorResponse(err);
    }
});
