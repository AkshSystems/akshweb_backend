import { Router } from "express";
import { body, query } from "express-validator";
import * as jobController from "../controllers/jobController.js";
import { authenticateAdmin } from "../middleware/authenticateAdmin.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { mongoIdParam } from "../middleware/mongoIdParam.js";
import { validateRequest } from "../middleware/validateRequest.js";

const router = Router();
export const employmentTypes = ["full-time", "part-time", "contract", "internship"];

const listQuery = [
  query("open").optional().isIn(["true", "false"]).withMessage("open must be true or false"),
  validateRequest,
];

const createRules = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("title is required")
    .isLength({ max: 200 }),
  body("description")
    .trim()
    .notEmpty()
    .withMessage("description is required")
    .isLength({ max: 20000 }),
  body("department").optional({ values: "falsy" }).trim().isLength({ max: 120 }),
  body("location").optional({ values: "falsy" }).trim().isLength({ max: 200 }),
  body("employmentType")
    .optional()
    .isIn(employmentTypes)
    .withMessage(`employmentType must be one of: ${employmentTypes.join(", ")}`),
  body("shortDescription").optional({ values: "falsy" }).trim().isLength({ max: 500 }),
  body("experienceRequired").optional({ values: "falsy" }).trim().isLength({ max: 120 }),
  body("requirements").optional().isArray(),
  body("requirements.*").optional({ values: "falsy" }).trim().isLength({ max: 500 }),
  body("salaryRange").optional({ values: "falsy" }).trim().isLength({ max: 120 }),
  body("isOpen").optional().isBoolean(),
  body("applyUrl").optional({ values: "falsy" }).trim().isLength({ max: 2000 }),
  validateRequest,
];

const updateRules = [
  body("title")
    .optional({ values: "falsy" })
    .trim()
    .notEmpty()
    .isLength({ max: 200 }),
  body("description")
    .optional({ values: "falsy" })
    .trim()
    .notEmpty()
    .isLength({ max: 20000 }),
  body("department").optional({ values: "falsy" }).trim().isLength({ max: 120 }),
  body("location").optional({ values: "falsy" }).trim().isLength({ max: 200 }),
  body("employmentType")
    .optional()
    .isIn(employmentTypes)
    .withMessage(`employmentType must be one of: ${employmentTypes.join(", ")}`),
  body("shortDescription").optional({ values: "falsy" }).trim().isLength({ max: 500 }),
  body("experienceRequired").optional({ values: "falsy" }).trim().isLength({ max: 120 }),
  body("requirements").optional().isArray(),
  body("requirements.*").optional({ values: "falsy" }).trim().isLength({ max: 500 }),
  body("salaryRange").optional({ values: "falsy" }).trim().isLength({ max: 120 }),
  body("isOpen").optional().isBoolean(),
  body("applyUrl").optional({ values: "falsy" }).trim().isLength({ max: 2000 }),
  validateRequest,
];

// Public read routes
router.get("/", listQuery, asyncHandler(jobController.listJobs));
router.get("/:id", mongoIdParam, asyncHandler(jobController.getJob));

// Protected write routes (admin only)
router.post("/", asyncHandler(authenticateAdmin), createRules, asyncHandler(jobController.createJob));
router.patch("/:id", asyncHandler(authenticateAdmin), mongoIdParam, updateRules, asyncHandler(jobController.updateJob));
router.delete("/:id", asyncHandler(authenticateAdmin), mongoIdParam, asyncHandler(jobController.deleteJob));

export { router as jobRoutes };
