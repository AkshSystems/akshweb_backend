import bcrypt from "bcrypt";
import { supabase } from "../db/supabase.js";
import { config } from "../config.js";
import { signAdminToken } from "../utils/token.js";

export async function login(req, res) {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = req.body.password;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const { data: admin, error } = await supabase
    .from("admins")
    .select("*")
    .eq("email", email)
    .maybeSingle();

  if (error || !admin) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const valid = await bcrypt.compare(password, admin.password_hash);
  if (!valid) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = signAdminToken(admin.id, admin.email);
  res.status(200).json({
    token,
    expiresIn: config.jwtExpiresIn,
    admin: {
      id: admin.id,
      _id: admin.id,
      email: admin.email,
      name: admin.name,
    },
  });
}

export function me(req, res) {
  res.status(200).json({ admin: req.admin });
}
