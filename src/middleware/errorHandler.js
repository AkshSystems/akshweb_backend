/**
 * Global Express error handler. Place after all routes.
 */
export function errorHandler(err, _req, res, _next) {
  console.error(err);

  // PostgreSQL duplicate key error (code 23505 in Supabase)
  if (err.code === "23505" || err.message?.includes("duplicate key")) {
    return res.status(409).json({
      error: "Duplicate value",
      message: "A record with this field already exists",
    });
  }

  if (err.status && err.message) {
    return res.status(err.status).json({ error: err.message });
  }

  const status = err.statusCode || 500;
  const message =
    status === 500 ? "Internal server error" : err.message || "Error";

  res.status(status).json({ error: message });
}
