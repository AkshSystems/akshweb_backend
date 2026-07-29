import { Router } from "express";
import { body, query } from "express-validator";
import * as testimonialController from "../controllers/testimonialController.js";
import { authenticateAdmin } from "../middleware/authenticateAdmin.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { mongoIdParam } from "../middleware/mongoIdParam.js";
import { validateRequest } from "../middleware/validateRequest.js";

const router = Router();

const listQuery = [
  query("featured")
    .optional()
    .isIn(["true", "false"])
    .withMessage("featured must be true or false"),
  validateRequest,
];

const createRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("name is required")
    .isLength({ max: 120 }),
  body("role").optional({ values: "falsy" }).trim().isLength({ max: 120 }),
  body("company").optional({ values: "falsy" }).trim().isLength({ max: 120 }),
  body("content")
    .trim()
    .notEmpty()
    .withMessage("content is required")
    .isLength({ max: 5000 }),
  body("rating")
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage("rating must be an integer from 1 to 5"),
  body("avatarUrl").optional({ values: "falsy" }).trim().isLength({ max: 2000 }),
  body("featured").optional().isBoolean(),
  validateRequest,
];

const updateRules = [
  body("name")
    .optional({ values: "falsy" })
    .trim()
    .notEmpty()
    .isLength({ max: 120 }),
  body("role").optional({ values: "falsy" }).trim().isLength({ max: 120 }),
  body("company").optional({ values: "falsy" }).trim().isLength({ max: 120 }),
  body("content")
    .optional({ values: "falsy" })
    .trim()
    .notEmpty()
    .isLength({ max: 5000 }),
  body("rating")
    .optional({ nullable: true })
    .isInt({ min: 1, max: 5 })
    .withMessage("rating must be an integer from 1 to 5"),
  body("avatarUrl").optional({ values: "falsy" }).trim().isLength({ max: 2000 }),
  body("featured").optional().isBoolean(),
  validateRequest,
];

router.get("/", listQuery, asyncHandler(testimonialController.listTestimonials));
router.get("/:id", mongoIdParam, asyncHandler(testimonialController.getTestimonial));
router.post("/", asyncHandler(authenticateAdmin), createRules, asyncHandler(testimonialController.createTestimonial));
router.patch("/:id", asyncHandler(authenticateAdmin), mongoIdParam, updateRules, asyncHandler(testimonialController.updateTestimonial));
router.delete("/:id", asyncHandler(authenticateAdmin), mongoIdParam, asyncHandler(testimonialController.deleteTestimonial));

export { router as testimonialRoutes };
