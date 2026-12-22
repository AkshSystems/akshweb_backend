import { Router } from "express";
import { config } from "../config.js";
import { mailConfigurationError } from "../utils/mailTransport.js";
import { supabase } from "../db/supabase.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authRoutes } from "./authRoutes.js";
import { blogRoutes } from "./blogRoutes.js";
import { contactRoutes } from "./contactRoutes.js";
import { jobRoutes } from "./jobRoutes.js";
import { serviceRoutes } from "./serviceRoutes.js";
import { testimonialRoutes } from "./testimonialRoutes.js";
import { applicationRoutes } from "./applicationRoutes.js";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "server" });
});

// Keep liveness separate from readiness. The latter checks Supabase without
// returning any contact records or exposing internal error details.
apiRouter.get("/ready", asyncHandler(async (_req, res) => {
  res.set("Cache-Control", "no-store");
  const { error } = await supabase.from("contacts")
    .select("id", { head: true }).limit(1)
    .abortSignal(AbortSignal.timeout(10_000));
  if (error) {
    console.error("Database readiness check failed", { code: error.code || "unknown" });
    return res.status(503).json({ status: "unavailable", database: "unavailable" });
  }
  // Configuration is not proof of delivery; no credentials or addresses are exposed.
  return res.status(200).json({
    status: "ok",
    database: "reachable",
    email: { transport: "smtp", configured: !mailConfigurationError(config.mail) },
  });
}));

apiRouter.use("/auth", authRoutes);
apiRouter.use("/services", serviceRoutes);
apiRouter.use("/blogs", blogRoutes);
apiRouter.use("/testimonials", testimonialRoutes);
apiRouter.use("/contacts", contactRoutes);
apiRouter.use("/jobs", jobRoutes);
apiRouter.use("/applications", applicationRoutes);
