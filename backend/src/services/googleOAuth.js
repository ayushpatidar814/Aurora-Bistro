import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import jwt from "jsonwebtoken";

import { logger } from "../config/logger.js";
import { User } from "../models/User.js";
import { createAuditLog } from "./auditTrail.js";

let initialized = false;
let googleConfigured = false;

function initPassport() {
  if (initialized) return;
  initialized = true;

  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    logger.warn("Google OAuth not configured (missing client id/secret). /auth/google will fail until env is set.");
    return;
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile?.emails?.[0]?.value;
          const googleId = profile?.id;
          const name = profile?.displayName || "Google User";

          if (!email) return done(new Error("Google account has no email."));

          let user =
            (await User.findOne({ googleId })) ||
            (await User.findOne({ email }));

          if (!user) {
            const isFirstAdmin = process.env.FIRST_ADMIN_EMAIL && email === process.env.FIRST_ADMIN_EMAIL;
            user = await User.create({
              name,
              email,
              googleId,
              role: isFirstAdmin ? "admin" : "customer"
            });
          } else {
            // Keep the profile in sync
            user.name = user.name || name;
            user.googleId = user.googleId || googleId;
            await user.save();
          }

          await createAuditLog({
            action: "LOGIN",
            userId: String(user._id),
            meta: { provider: "google" }
          });

          return done(null, {
            id: String(user._id),
            email: user.email,
            name: user.name,
            role: user.role
          });
        } catch (err) {
          logger.error("Google OAuth verify failed", { err: err?.message || String(err) });
          return done(err);
        }
      }
    )
  );

  googleConfigured = true;
}

const googleAuthStart = passport.authenticate("google", {
  scope: ["profile", "email"],
  prompt: "select_account"
});

const googleAuthCallback = (req, res, next) => {
  if (!googleConfigured) {
    return res.status(503).json({
      success: false,
      error: { message: "Google OAuth not configured" }
    });
  }

  passport.authenticate("google", { session: false }, async (err, user) => {
    try {
      if (err) return next(err);
      if (!user) return res.redirect(`${process.env.CLIENT_URL}/login?error=google`);

      const token = jwt.sign(
        { sub: user.id, role: user.role, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      return res.redirect(
        `${process.env.CLIENT_URL}/auth/google?token=${encodeURIComponent(token)}`
      );
    } catch (e) {
      return next(e);
    }
  })(req, res, next);
};

const googleAuthStartHandler = (req, res, next) => {
  if (!googleConfigured) {
    return res.status(503).json({
      success: false,
      error: { message: "Google OAuth not configured" }
    });
  }
  return googleAuthStart(req, res, next);
};

export { initPassport, googleAuthStartHandler, googleAuthCallback };

