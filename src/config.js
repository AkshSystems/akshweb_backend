export function parseOrigins(raw, production = process.env.NODE_ENV === "production") {
  const origins = (raw || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  // Both verified company domains must work, even if only one is configured.
  const companyOrigins = ["https://akshsystems.com", "https://www.akshsystems.com"];
  if (production || companyOrigins.some((origin) => origins.includes(origin))) {
    origins.push(...companyOrigins);
  }
  if (!origins.length && !production) origins.push("http://localhost:5173");
  return [...new Set(origins)];
}

export const config = {
  port: Number(process.env.PORT || 3001),
  nodeEnv: process.env.NODE_ENV || "development",
  clientOrigin: parseOrigins(process.env.CLIENT_ORIGIN),
  supabase: {
    url: process.env.SUPABASE_URL,
    publishableKey: process.env.SUPABASE_PUBLISHABLE_KEY,
    secretKey: process.env.SUPABASE_SECRET_KEY,
    jwksUrl: process.env.SUPABASE_JWKS_URL,
  },
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS || 12),
  mail: {
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT),
    secure: String(process.env.MAIL_SECURE || "false").toLowerCase() === "true",
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
    fromName: process.env.MAIL_FROM_NAME,
    fromAddress: process.env.MAIL_FROM_ADDRESS,
  },
};

export function assertAuthEnv() {
  if (!config.jwtSecret || config.jwtSecret.length < 16) {
    throw new Error(
      "JWT_SECRET must be set (recommended: at least 32 random characters)"
    );
  }
  if (!config.supabase.url || (!config.supabase.secretKey && !config.supabase.publishableKey)) {
    throw new Error(
      "SUPABASE_URL and SUPABASE_SECRET_KEY (or SUPABASE_PUBLISHABLE_KEY) must be set in .env"
    );
  }
}
