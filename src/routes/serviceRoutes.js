import { Router } from "express";
import { body, query } from "express-validator";
import * as serviceController from "../controllers/serviceController.js";
import { authenticateAdmin } from "../middleware/authenticateAdmin.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { mongoIdParam } from "../middleware/mongoIdParam.js";
import { validateRequest } from "../middleware/validateRequest.js";

const router = Router();

router.use(asyncHandler(authenticateAdmin));

const listQuery = [
  query("active").optional().isIn(["true", "false"]).withMessage("active must be true or false"),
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
    .isLength({ max: 10000 }),
  body("slug").optional({ values: "falsy" }).trim().isLength({ max: 200 }),
  body("summary").optional({ values: "falsy" }).trim().isLength({ max: 500 }),
  body("icon").optional({ values: "falsy" }).trim().isLength({ max: 200 }),
  body("sortOrder").optional().isInt({ min: -100000, max: 100000 }),
  body("isActive").optional().isBoolean(),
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
    .isLength({ max: 10000 }),
  body("slug").optional({ values: "falsy" }).trim().isLength({ max: 200 }),
  body("summary").optional({ values: "falsy" }).trim().isLength({ max: 500 }),
  body("icon").optional({ values: "falsy" }).trim().isLength({ max: 200 }),
  body("sortOrder").optional().isInt({ min: -100000, max: 100000 }),
  body("isActive").optional().isBoolean(),
  validateRequest,
];

router.get("/", listQuery, asyncHandler(serviceController.listServices));
router.get("/:id", mongoIdParam, asyncHandler(serviceController.getService));
router.post("/", createRules, asyncHandler(serviceController.createService));
router.patch("/:id", mongoIdParam, updateRules, asyncHandler(serviceController.updateService));
router.delete("/:id", mongoIdParam, asyncHandler(serviceController.deleteService));

export { router as serviceRoutes };
