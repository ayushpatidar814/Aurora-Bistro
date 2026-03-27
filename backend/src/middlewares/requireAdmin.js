import { AppError } from "../utils/AppError.js";

function requireAdmin(req, res, next) {
  if (!req.user) return next(new AppError(401, "Not authenticated"));
  if (req.user.role !== "admin") return next(new AppError(403, "Admin access required"));
  next();
}

export { requireAdmin };

