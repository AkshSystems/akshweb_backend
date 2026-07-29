import { Router } from "express";
import { body, query } from "express-validator";
import * as blogController from "../controllers/blogController.js";
import { authenticateAdmin } from "../middleware/authenticateAdmin.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { mongoIdParam } from "../middleware/mongoIdParam.js";
import { validateRequest } from "../middleware/validateRequest.js";

const router = Router();

const listQuery = [
  query("published")
    .optional()
    .isIn(["true", "false"])
    .withMessage("published must be true or false"),
  validateRequest,
];

const createRules = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("title is required")
    .isLength({ max: 300 }),
  body("content")
    .trim()
    .notEmpty()
    .withMessage("content is required")
    .isLength({ max: 100000 }),
  body("slug").optional({ values: "falsy" }).trim().isLength({ max: 200 }),
  body("excerpt").optional({ values: "falsy" }).trim().isLength({ max: 1000 }),
  body("author").optional({ values: "falsy" }).trim().isLength({ max: 120 }),
  body("tags").optional().isArray(),
  body("tags.*").optional().trim().isLength({ max: 50 }),
  body("published").optional().isBoolean(),
  body("coverImageUrl").optional({ values: "falsy" }).trim().isLength({ max: 2000 }),
  validateRequest,
];

const updateRules = [
  body("title")
    .optional({ values: "falsy" })
    .trim()
    .notEmpty()
    .isLength({ max: 300 }),
  body("content")
    .optional({ values: "falsy" })
    .trim()
    .notEmpty()
    .isLength({ max: 100000 }),
  body("slug").optional({ values: "falsy" }).trim().isLength({ max: 200 }),
  body("excerpt").optional({ values: "falsy" }).trim().isLength({ max: 1000 }),
  body("author").optional({ values: "falsy" }).trim().isLength({ max: 120 }),
  body("tags").optional().isArray(),
  body("tags.*").optional().trim().isLength({ max: 50 }),
  body("published").optional().isBoolean(),
  body("coverImageUrl").optional({ values: "falsy" }).trim().isLength({ max: 2000 }),
  validateRequest,
];

// Public read routes
router.get("/", listQuery, asyncHandler(blogController.listBlogs));
router.get("/:id", mongoIdParam, asyncHandler(blogController.getBlog));

// Protected write routes (admin only)
router.post("/", asyncHandler(authenticateAdmin), createRules, asyncHandler(blogController.createBlog));
router.patch("/:id", asyncHandler(authenticateAdmin), mongoIdParam, updateRules, asyncHandler(blogController.updateBlog));
router.delete("/:id", asyncHandler(authenticateAdmin), mongoIdParam, asyncHandler(blogController.deleteBlog));

export { router as blogRoutes };
