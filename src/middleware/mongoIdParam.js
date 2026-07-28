import { param } from "express-validator";
import { validateRequest } from "./validateRequest.js";

export const mongoIdParam = [
  param("id").notEmpty().withMessage("Invalid id"),
  validateRequest,
];
