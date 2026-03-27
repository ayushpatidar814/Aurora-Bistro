import { AppError } from "../utils/AppError.js";
import { logger } from "../config/logger.js";

function errorHandler(err, req, res, next) {
  // eslint-disable-next-line no-unused-vars
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const message = err instanceof AppError ? err.message : "Internal Server Error";
  const details = err.details;

  logger.error("Request failed", {
    message: err.message,
    statusCode,
    path: req.originalUrl,
    details
  });

  return res.status(statusCode).json({
    success: false,
    error: {
      message,
      ...(process.env.NODE_ENV === "development" && details ? { details } : {})
    }
  });
}

export { errorHandler };

