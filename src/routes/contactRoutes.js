import { Router } from "express";
import { body, query } from "express-validator";
import * as contactController from "../controllers/contactController.js";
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
  body("name")
    .trim()
    .notEmpty()
    .withMessage("name is required")
    .isLength({ max: 120 }),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("email is required")
    .isEmail()
    .withMessage("email must be valid")
    .isLength({ max: 254 }),
  body("phone").optional({ values: "falsy" }).trim().isLength({ max: 40 }),
  body("subject").optional({ values: "falsy" }).trim().isLength({ max: 200 }),
  body("message")
    .trim()
    .notEmpty()
    .withMessage("message is required")
    .isLength({ max: 10000 }),
  validateRequest,
];

/** Public: site visitors submit the contact form */
router.post("/", createRules, asyncHandler(contactController.createContact));

/** Admin-only: list, read, and reply to submissions */
router.get(
  "/",
  asyncHandler(authenticateAdmin),
  listQuery,
  asyncHandler(contactController.listContacts)
);
router.get(
  "/:id",
  asyncHandler(authenticateAdmin),
  mongoIdParam,
  asyncHandler(contactController.getContact)
);
router.post(
  "/:id/reply",
  asyncHandler(authenticateAdmin),
  mongoIdParam,
  asyncHandler(contactController.replyToContact)
);

export { router as contactRoutes };
