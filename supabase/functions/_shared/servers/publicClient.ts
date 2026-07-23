// supabase/functions/_shared/servers/client.ts
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { config } from "./env.ts";

const SUPABASE_URL = config["SUPABASE_URL"];
const SUPABASE_ANON_KEY = config["SUPABASE_ANON_KEY"];

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
        "Missing SUPABASE_URL or SUPABASE_ANON_KEY for public client",
    );
}

declare global {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    var __supabase: any | undefined;
}

if (!globalThis.__supabase) {
    globalThis.__supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { persistSession: false },
    });
}

export const publicClient = globalThis.__supabase as ReturnType<
    typeof createClient
>;
export default publicClient;
