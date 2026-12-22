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

export function readMailConfig(env = process.env) {
  const resendApiKey = env.RESEND_API_KEY?.trim() || "";
  const provider = (env.MAIL_PROVIDER?.trim() ||
    (resendApiKey || env.RENDER === "true" ? "resend" : "smtp")).toLowerCase();
  const port = Number(env.MAIL_PORT || 587);
  const fromAddress = env.MAIL_FROM_ADDRESS?.trim() || "";
  return {
    provider,
    resendApiKey,
    host: env.MAIL_HOST?.trim(),
    port,
    secure: env.MAIL_SECURE === undefined || env.MAIL_SECURE === ""
      ? port === 465
      : env.MAIL_SECURE.toLowerCase() === "true",
    user: env.MAIL_USER,
    pass: env.MAIL_PASS,
    fromName: env.MAIL_FROM_NAME?.trim() || "Aksh Systems",
    fromAddress,
    replyTo: env.MAIL_REPLY_TO?.trim() || fromAddress,
  };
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
  mail: readMailConfig(),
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
