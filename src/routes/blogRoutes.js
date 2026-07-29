import { Router } from "express";
import { body, query } from "express-validator";
import * as blogController from "../controllers/blogController.js";
import { authenticateAdmin } from "../middleware/authenticateAdmin.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { mongoIdParam } from "../middleware/mongoIdParam.js";
import { validateRequest } from "../middleware/validateRequest.js";

// Public read routes
router.get("/", listQuery, asyncHandler(blogController.listBlogs));
router.get("/:id", mongoIdParam, asyncHandler(blogController.getBlog));

// Protected write routes (admin only)
router.post("/", asyncHandler(authenticateAdmin), createRules, asyncHandler(blogController.createBlog));
router.patch("/:id", asyncHandler(authenticateAdmin), mongoIdParam, updateRules, asyncHandler(blogController.updateBlog));
router.delete("/:id", asyncHandler(authenticateAdmin), mongoIdParam, asyncHandler(blogController.deleteBlog));

export { router as blogRoutes };
