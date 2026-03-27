import express from "express";
import { requireAdmin } from "../middlewares/requireAdmin.js";
import { authRequired } from "../middlewares/auth.js";
import adminController from "../controllers/adminController.js";

const router = express.Router();

router.get(
  "/orders",
  authRequired,
  requireAdmin,
  adminController.getAllOrders
);

const adminRoutes = router;
export default adminRoutes;

