import { Router } from "express";
import { body, query } from "express-validator";
import * as serviceController from "../controllers/serviceController.js";
import { authenticateAdmin } from "../middleware/authenticateAdmin.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { mongoIdParam } from "../middleware/mongoIdParam.js";
import { validateRequest } from "../middleware/validateRequest.js";

// Public read routes
router.get("/", listQuery, asyncHandler(serviceController.listServices));
router.get("/:id", mongoIdParam, asyncHandler(serviceController.getService));

// Protected write routes (admin only)
router.post("/", asyncHandler(authenticateAdmin), createRules, asyncHandler(serviceController.createService));
router.patch("/:id", asyncHandler(authenticateAdmin), mongoIdParam, updateRules, asyncHandler(serviceController.updateService));
router.delete("/:id", asyncHandler(authenticateAdmin), mongoIdParam, asyncHandler(serviceController.deleteService));

export { router as serviceRoutes };
