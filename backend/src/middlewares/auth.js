import jwt from "jsonwebtoken";
import { AppError } from "../utils/AppError.js";
import { User } from "../models/User.js";

async function authRequired(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.split(" ")[1];
    if (!token) return next(new AppError(401, "Missing Authorization token"));

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select("_id email name role");
    if (!user) return next(new AppError(401, "Invalid session"));

    req.user = {
      id: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role
    };

    next();
  } catch (err) {
    return next(new AppError(401, "Invalid or expired token"));
  }
}

export { authRequired };

