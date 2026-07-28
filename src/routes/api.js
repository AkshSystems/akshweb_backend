import { Router } from "express";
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

apiRouter.use("/auth", authRoutes);
apiRouter.use("/services", serviceRoutes);
apiRouter.use("/blogs", blogRoutes);
apiRouter.use("/testimonials", testimonialRoutes);
apiRouter.use("/contacts", contactRoutes);
apiRouter.use("/jobs", jobRoutes);
apiRouter.use("/applications", applicationRoutes);
