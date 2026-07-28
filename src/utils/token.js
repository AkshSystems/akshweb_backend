import jwt from "jsonwebtoken";
import { config } from "../config.js";

export function signAdminToken(adminId, email) {
  return jwt.sign({ sub: adminId, email }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}
