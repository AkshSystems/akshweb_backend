import "dotenv/config";
import { supabase } from "../src/db/supabase.js";

async function run() {
  console.log("Checking connection to Supabase database...");
  console.log("Supabase URL:", process.env.SUPABASE_URL);

  const tables = ["admins", "testimonials", "blogs", "services", "jobs", "applications", "contacts"];
  let allOk = true;

  for (const table of tables) {
    const { error } = await supabase.from(table).select("*").limit(1);
    if (error) {
      if (error.code === "PGRST205") {
        console.log(`[!] Table '${table}' does not exist in Supabase schema yet.`);
        allOk = false;
      } else {
        console.log(`[?] Table '${table}' query result:`, error.message);
      }
    } else {
      console.log(`[✓] Table '${table}' exists and accessible.`);
    }
  }

  if (!allOk) {
    console.log("\n=======================================================");
    console.log("NOTE: Please run the SQL migration script in your Supabase Dashboard:");
    console.log("1. Open https://supabase.com/dashboard");
    console.log("2. Select project 'lthkiaxmygpcwdzakugp'");
    console.log("3. Go to SQL Editor -> New query");
    console.log("4. Paste the content of 'server/scripts/schema.sql'");
    console.log("5. Click Run");
    console.log("=======================================================\n");
  } else {
    console.log("\nAll Supabase database tables are ready!");
  }
}

run().catch(console.error);
