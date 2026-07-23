import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { errorResponse, jsonResponse } from "../../_shared/response.ts";
import { parseQueryParams } from "../../_shared/utils.ts";
import { getMediaForProject } from "../../_shared/services/media.ts";

Deno.serve(async (req) => {
    if (req.method === "OPTIONS") return jsonResponse(null, 204);
    if (req.method !== "GET") return errorResponse("Method not allowed", 405);

    try {
        const params = parseQueryParams(req);

        if (!params.slug) {
            return errorResponse("Slug is required", 400);
        }

        const response = await getMediaForProject(params.slug);

        if (!response.meta.projectId) {
            return errorResponse("Project not found", 404);
        }

        return jsonResponse(response);
    } catch (error) {
        console.error(error);
        const err = error instanceof Error ? error.message : String(error);
        return errorResponse(err);
    }
});
