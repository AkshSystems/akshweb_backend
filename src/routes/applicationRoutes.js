import { Router } from "express";
import { body, query } from "express-validator";
import * as applicationController from "../controllers/applicationController.js";
import { authenticateAdmin } from "../middleware/authenticateAdmin.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { mongoIdParam } from "../middleware/mongoIdParam.js";
import { validateRequest } from "../middleware/validateRequest.js";

const router = Router();

const listQuery = [
  query("limit").optional().isInt({ min: 1, max: 100 }),
  query("skip").optional().isInt({ min: 0 }),
  validateRequest,
];

const createRules = [
  body("jobId")
    .trim()
    .notEmpty()
    .withMessage("jobId is required")
    .isMongoId()
    .withMessage("jobId must be a valid Mongo ID"),
  body("name")
    .trim()
    .notEmpty()
    .withMessage("name is required")
    .isLength({ max: 120 })
    .withMessage("name can be at most 120 characters"),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("email is required")
    .isEmail()
    .withMessage("email must be valid")
    .isLength({ max: 254 }),
  body("phone")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 40 })
    .withMessage("phone can be at most 40 characters"),
  body("resumeUrl")
    .trim()
    .notEmpty()
    .withMessage("resumeUrl is required")
    .isURL()
    .withMessage("resumeUrl must be a valid URL (e.g. GitHub, Google Drive, or Portfolio link)")
    .isLength({ max: 2000 }),
  body("coverLetter")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 10000 })
    .withMessage("coverLetter can be at most 10000 characters"),
  validateRequest,
];

/** Public endpoint to apply for a job */
router.post("/", createRules, asyncHandler(applicationController.createApplication));

/** Admin-only endpoints to manage applications */
router.get(
  "/",
  asyncHandler(authenticateAdmin),
  listQuery,
  asyncHandler(applicationController.listApplications)
);

router.delete(
  "/:id",
  asyncHandler(authenticateAdmin),
  mongoIdParam,
  asyncHandler(applicationController.deleteApplication)
);

export { router as applicationRoutes };
