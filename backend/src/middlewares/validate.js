import { z } from "zod";
import { AppError } from "../utils/AppError.js";

function validateBody(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const issues = parsed.error.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message
      }));
      return next(new AppError(400, "Invalid request body", issues));
    }
    req.body = parsed.data;
    next();
  };
}

function validateQuery(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.query);
    if (!parsed.success) {
      const issues = parsed.error.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message
      }));
      return next(new AppError(400, "Invalid query parameters", issues));
    }
    req.query = parsed.data;
    next();
  };
}

function validateParams(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.params);
    if (!parsed.success) {
      const issues = parsed.error.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message
      }));
      return next(new AppError(400, "Invalid path parameters", issues));
    }
    req.params = parsed.data;
    next();
  };
}

export { validateBody, validateQuery, validateParams };

