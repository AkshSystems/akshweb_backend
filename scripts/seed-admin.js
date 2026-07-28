import "dotenv/config";
import bcrypt from "bcrypt";
import { config } from "../src/config.js";
import { supabase } from "../src/db/supabase.js";

const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.SEED_ADMIN_PASSWORD;
const name = process.env.SEED_ADMIN_NAME?.trim();

if (!email || !password) {
  console.error(
    "Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env before running seed:admin."
  );
  process.exit(1);
}

if (password.length < 8) {
  console.error("SEED_ADMIN_PASSWORD must be at least 8 characters.");
  process.exit(1);
}

let exitCode = 0;

try {
  const { data: existing } = await supabase
    .from("admins")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (existing) {
    console.log("An admin with this email already exists in Supabase. No changes made.");
  } else {
    const password_hash = await bcrypt.hash(password, config.bcryptRounds);
    const { error } = await supabase.from("admins").insert({
      email,
      password_hash,
      ...(name ? { name } : {}),
    });

    if (error) {
      throw new Error(`Failed to insert admin: ${error.message}`);
    }
    console.log(`Created admin account in Supabase: ${email}`);
  }
} catch (err) {
  console.error(err);
  exitCode = 1;
}

process.exit(exitCode);
