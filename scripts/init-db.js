import "dotenv/config";
import { supabase } from "../src/db/supabase.js";

async function run() {
  console.log("Checking connection to Supabase database...");
  console.log("Supabase URL:", process.env.SUPABASE_URL);

  const tables = ["admins", "testimonials", "blogs", "services", "jobs", "applications", "contacts"];
  let allOk = true;
  let missingTable = false;

  for (const table of tables) {
    const { error } = await supabase.from(table).select("*").limit(1);
    if (error) {
      allOk = false;
      if (error.code === "PGRST205") {
        missingTable = true;
        console.log(`[!] Table '${table}' does not exist in Supabase schema yet.`);
      } else {
        console.log(`[!] Table '${table}' could not be checked:`, error.code || error.message);
      }
    } else {
      console.log(`[✓] Table '${table}' exists and accessible.`);
    }
  }

  if (!allOk) {
    process.exitCode = 1;
    console.log("\n=======================================================");
    if (!missingTable) {
      console.log("Database check failed. Verify SUPABASE_URL, server-side key, and network connectivity before making schema changes.");
      return;
    }
    console.log("NOTE: One or more tables are missing. Review the schema script in your Supabase Dashboard:");
    console.log("1. Open https://supabase.com/dashboard");
    console.log("2. Select project 'lthkiaxmygpcwdzakugp'");
    console.log("3. Go to SQL Editor -> New query");
    console.log("4. Paste the content of 'scripts/schema.sql'");
    console.log("5. Click Run");
    console.log("=======================================================\n");
  } else {
    console.log("\nAll Supabase database tables are ready!");
  }
}

run().catch((error) => { console.error(error.message); process.exitCode = 1; });
