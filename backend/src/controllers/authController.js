import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import { AppError } from "../utils/AppError.js";
import { User } from "../models/User.js";
import { createAuditLog } from "../services/auditTrail.js";

function signToken(user) {
  return jwt.sign(
    { sub: String(user._id), role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
}

const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return next(new AppError(409, "Email already in use"));

    const passwordHash = await bcrypt.hash(password, 12);

    const isFirstAdmin = process.env.FIRST_ADMIN_EMAIL && email === process.env.FIRST_ADMIN_EMAIL;
    const user = await User.create({
      name,
      email,
      passwordHash,
      phone,
      role: isFirstAdmin ? "admin" : "customer"
    });

    return res.status(201).json({
      success: true,
      data: { user: { id: String(user._id), name: user.name, email: user.email, phone: user.phone, role: user.role }, token: signToken(user) }
    });
  } catch (err) {
    return next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user) return next(new AppError(401, "Invalid email or password"));
    if (!user.passwordHash) return next(new AppError(401, "Use Google login for this account"));

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return next(new AppError(401, "Invalid email or password"));

    await createAuditLog({
      action: "LOGIN",
      userId: String(user._id),
      meta: { provider: "local" },
      ip: req.ip,
      userAgent: req.get("user-agent")
    });

    return res.json({
      success: true,
      data: { user: { id: String(user._id), name: user.name, email: user.email, role: user.role }, token: signToken(user) }
    });
  } catch (err) {
    return next(err);
  }
};

const logout = async (req, res) => {
  return res.status(204).send();
};

export { register, login, logout };


