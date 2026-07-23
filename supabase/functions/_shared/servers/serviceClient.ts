// supabase/functions/_shared/servers/serviceClient.ts
// Service-role client — bypasses RLS. Use ONLY for trusted server-side writes.
// Never expose the service role key to the browser.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { config } from "./env.ts";

const SUPABASE_URL = config["SUPABASE_URL"];
const SUPABASE_SERVICE_ROLE_KEY = config["SUPABASE_SERVICE_ROLE_KEY"];

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY for service client");
}

declare global {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    var __supabaseService: any | undefined;
}

if (!globalThis.__supabaseService) {
    globalThis.__supabaseService = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
    });
}

export const serviceClient = globalThis.__supabaseService as ReturnType<typeof createClient>;
export default serviceClient;
