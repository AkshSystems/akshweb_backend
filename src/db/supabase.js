import { createClient } from "@supabase/supabase-js";
import { config } from "../config.js";

const apiKey = config.supabase.secretKey || config.supabase.publishableKey;

if (!config.supabase.url || !apiKey) {
  throw new Error("Missing Supabase configuration. Check SUPABASE_URL and SUPABASE_SECRET_KEY in .env");
}

export const supabase = createClient(config.supabase.url, apiKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
