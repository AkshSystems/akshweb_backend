import jwt from "jsonwebtoken";
import { supabase } from "../db/supabase.js";
import { config } from "../config.js";

/**
 * Requires `Authorization: Bearer <JWT>`. Sets `req.admin`.
 */
export async function authenticateAdmin(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const token = header.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch (e) {
    if (e.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Token expired" });
    }
    return res.status(401).json({ error: "Invalid token" });
  }

  const { data: admin } = await supabase
    .from("admins")
    .select("id, email, name")
    .eq("id", payload.sub)
    .maybeSingle();

  if (!admin) {
    return res.status(401).json({ error: "Invalid or expired session" });
  }

  req.admin = {
    id: admin.id,
    _id: admin.id,
    email: admin.email,
    name: admin.name,
  };
  next();
}
