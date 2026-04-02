import express from "express";

import authRoutes from "./authRoutes.js";
import userRoutes from "./userRoutes.js";
import menuRoutes from "./menuRoutes.js";
import orderRoutes from "./orderRoutes.js";
import adminRoutes from "./adminRoutes.js";
import cartRoutes from "./cartRoutes.js";

const routesV1 = express.Router();

routesV1.use("/auth", authRoutes);
routesV1.use("/users", userRoutes);
routesV1.use("/menu", menuRoutes);
routesV1.use("/cart", cartRoutes);
routesV1.use("/orders", orderRoutes);
routesV1.use("/admin", adminRoutes);

export default routesV1;

