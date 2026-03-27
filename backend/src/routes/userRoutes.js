import express from "express";
import { z } from "zod";

import { authRequired } from "../middlewares/auth.js";
import { validateBody } from "../middlewares/validate.js";
import { getMe, updateMe } from "../controllers/userController.js";

const router = express.Router();

router.get("/me", authRequired, getMe);

router.put(
  "/me",
  authRequired,
  validateBody(
    z.object({
      name: z.string().min(1).max(80).optional(),
      phone: z.string().min(3).max(30).optional(),
      address: z
        .object({
          line1: z.string().min(1).max(120),
          line2: z.string().max(120).optional(),
          city: z.string().min(1).max(80),
          state: z.string().min(1).max(80).optional(),
          postalCode: z.string().min(1).max(20),
          country: z.string().min(1).max(80).optional()
        })
        .optional()
    })
  ),
  updateMe
);

const userRoutes = router;
export default userRoutes;

