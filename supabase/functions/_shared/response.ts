// Standardized API responses
export const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export const jsonResponse = (data: unknown, status = 200) => {
    const resp = data ? JSON.stringify(data) : null;

    return new Response(resp, {
        status,
        headers: corsHeaders,
    });
};

export const errorResponse = (err: unknown, status = 400): Response => {
    if (err && typeof err === "object" && "message" in err) {
        console.error("Supabase error:", err);
        return jsonResponse(
            { message: err.message, statusCode: status },
            status,
        );
    }

    if (err instanceof Error) {
        console.error("JS Error:", err);
        return jsonResponse({ message: err.message, statusCode: 500 }, 500);
    }

    console.error("Unknown error:", err);
    return jsonResponse({ message: String(err), statusCode: 500 }, 500);
};
