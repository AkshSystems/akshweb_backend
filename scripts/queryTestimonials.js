import "dotenv/config";
import { supabase } from "../src/db/supabase.js";
import { normalizeRecord } from "../src/utils/normalize.js";

async function run() {
  console.log("Querying Supabase testimonials...");
  const { data, count, error } = await supabase
    .from("testimonials")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(10);

  if (error) {
    console.error("Error querying testimonials:", error);
    return;
  }

  console.log("Total testimonials count in Supabase DB:", count || 0);
  console.log("Latest testimonials:");
  console.log(JSON.stringify(normalizeRecord(data || []), null, 2));
}

run().catch(console.error);
