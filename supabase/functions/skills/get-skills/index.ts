import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { errorResponse, jsonResponse } from "../../_shared/response.ts";
import { getSkills } from "../../_shared/services/skills.ts";

Deno.serve(async (req) => {
    if (req.method === "OPTIONS") return jsonResponse(null, 204);
    if (req.method !== "GET") return errorResponse("Method not allowed", 405);

    try {
        const response = await getSkills();

        return jsonResponse(response);
    } catch (error) {
        console.error(error);
        const err = error instanceof Error ? error.message : String(error);
        return errorResponse(err);
    }
});
