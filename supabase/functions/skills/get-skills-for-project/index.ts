import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { errorResponse, jsonResponse } from "../../_shared/response.ts";
import { getSkillsForProject } from "../../_shared/services/skills.ts";
import { parseQueryParams } from "../../_shared/utils.ts";

Deno.serve(async (req) => {
    if (req.method === "OPTIONS") return jsonResponse(null, 204);
    if (req.method !== "GET") return errorResponse("Method not allowed", 405);

    try {
        const { id } = parseQueryParams(req);

        if (!id) throw new Error("Id is required");

        const response = await getSkillsForProject(id);

        return jsonResponse(response);
    } catch (error) {
        console.error(error);
        const err = error instanceof Error ? error.message : String(error);
        return errorResponse(err);
    }
});
