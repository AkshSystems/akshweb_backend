import { Router } from "express";
import { body } from "express-validator";
import * as authController from "../controllers/authController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authenticateAdmin } from "../middleware/authenticateAdmin.js";
import { validateRequest } from "../middleware/validateRequest.js";

const router = Router();

const loginRules = [
  body("email").trim().notEmpty().withMessage("email is required").isEmail(),
  body("password")
    .notEmpty()
    .withMessage("password is required")
    .isLength({ min: 8, max: 128 }),
  validateRequest,
];

router.post("/login", loginRules, asyncHandler(authController.login));
router.get(
  "/me",
  asyncHandler(authenticateAdmin),
  authController.me
);

export { router as authRoutes };
