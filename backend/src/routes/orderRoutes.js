import express from "express";
import { z } from "zod";
import rateLimit from "express-rate-limit";

import { validateBody } from "../middlewares/validate.js";
import { authRequired } from "../middlewares/auth.js";
import { create, getUserOrders } from "../controllers/orderController.js";

const router = express.Router();

const orderLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 900000),
  max: Number(process.env.RATE_LIMIT_MAX || 50),
  standardHeaders: true,
  legacyHeaders: false
});

router.post(
  "/",
  authRequired,
  orderLimiter,
  validateBody(
    z.object({
      shippingAddress: z.object({
        line1: z.string().min(1).max(120),
        line2: z.string().max(120).optional(),
        city: z.string().min(1).max(80),
        state: z.string().max(80).optional(),
        postalCode: z.string().min(1).max(20),
        country: z.string().max(80).optional()
      }),
      payment: z.object({
        method: z.enum(["card", "cod"]),
        paymentToken: z.string().optional()
      }),
      notes: z.string().max(500).optional(),
      items: z
        .array(
          z.object({
            menuItemId: z.string().min(1),
            quantity: z.number().int().positive().max(50)
          })
        )
        .min(1)
    })
  ),
  create
);

router.get("/", authRequired, getUserOrders);

const orderRoutes = router;
export default orderRoutes;

