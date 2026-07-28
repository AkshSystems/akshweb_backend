import { validationResult } from "express-validator";

export function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(422).json({
      error: "Validation failed",
      details: result.array({ onlyFirstError: false }),
    });
  }
  next();
}
