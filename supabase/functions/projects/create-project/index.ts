import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { errorResponse, jsonResponse } from "../../_shared/response.ts";
import { createProject } from "../../_shared/services/project.ts";

Deno.serve(async (req) => {
    try {
        const projectData = req.json();

        const response = await createProject(projectData);

        return jsonResponse(response);
    } catch (err) {
        console.error(err);
        const error = err instanceof Error
            ? err.message
            : new Error(String(err));
        return errorResponse(error);
    }
});
