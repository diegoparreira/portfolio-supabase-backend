import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { errorResponse, jsonResponse } from "../../_shared/response.ts";
import { parseQueryParams } from "../../_shared/utils.ts";
import { getProjects } from "../../_shared/services/project.ts";

Deno.serve(async (req) => {
    try {
        const params = parseQueryParams(req);

        const response = await getProjects(params);

        return jsonResponse(response);
    } catch (err) {
        console.error(err);
        const error = err instanceof Error
            ? err.message
            : new Error(String(err));
        return errorResponse(error);
    }
});
