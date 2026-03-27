import express from "express";
import { z } from "zod";
import rateLimit from "express-rate-limit";

import { validateBody } from "../middlewares/validate.js";
// import { AppError } from "../utils/AppError.js";
import { login, logout, register } from "../controllers/authController.js";
import { googleAuthCallback, googleAuthStartHandler } from "../services/googleOAuth.js";

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 900000),
  max: Number(process.env.RATE_LIMIT_MAX || 50),
  standardHeaders: true,
  legacyHeaders: false
});

router.post(
  "/register",
  authLimiter,
  validateBody(
    z.object({
      name: z.string().min(1).max(80),
      email: z.string().email(),
      password: z.string().min(8).max(200)
    })
  ),
  register
);

router.post(
  "/login",
  authLimiter,
  validateBody(
    z.object({
      email: z.string().email(),
      password: z.string().min(1).max(200)
    })
  ),
  login
);

// Google OAuth (redirect-based)
router.get("/google", googleAuthStartHandler);
router.get("/google/callback", googleAuthCallback);

router.post("/logout", logout);

const authRoutes = router;
export default authRoutes;

