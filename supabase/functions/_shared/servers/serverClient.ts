// supabase/functions/_shared/servers/serverClient.ts
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { config } from "./env.ts";

const SUPABASE_URL = config["SUPABASE_URL"];
const SUPABASE_SERVICE_ROLE_KEY = config["SUPABASE_SERVICE_ROLE_KEY"];

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
        "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY for server client",
    );
}

// reuse client across cold-starts/reused instances
declare global {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    var __serverSupabase: any | undefined;
}

if (!globalThis.__serverSupabase) {
    globalThis.__serverSupabase = createClient(
        SUPABASE_URL,
        SUPABASE_SERVICE_ROLE_KEY,
        { auth: { persistSession: false } },
    );
}

export const serverSupabase = globalThis.__serverSupabase as ReturnType<
    typeof createClient
>;
export default serverSupabase;
