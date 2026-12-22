import { createClient } from "@supabase/supabase-js";
import { config } from "../config.js";

const apiKey = (config.supabase.secretKey || config.supabase.publishableKey)?.trim();
const url = config.supabase.url?.trim();

if (!url || !apiKey) {
  throw new Error("Missing Supabase configuration. Check SUPABASE_URL and SUPABASE_SECRET_KEY in .env");
}

export const supabase = createClient(url, apiKey, {
  global: {
    fetch: async (input, init) => {
      try {
        return await fetch(input, init);
      } catch (error) {
        // Supabase may flatten the underlying TypeError; log only the transport
        // error classification (never headers, request payloads, keys or URLs).
        console.error("Supabase network request failed", {
          code: error.cause?.code || error.code || error.name,
          cause: error.cause?.name,
        });
        throw error;
      }
    },
  },
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
