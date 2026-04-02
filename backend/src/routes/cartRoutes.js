import express from "express";
import { getCart, addToCart, updateCartItem, removeCartItem } from "../controllers/cartController.js";
import { authRequired } from "../middlewares/auth.js";

const router = express.Router();

router.get("/", authRequired, getCart);
router.post("/add", authRequired, addToCart);
router.put("/update", authRequired, updateCartItem);
router.delete("/remove", authRequired, removeCartItem);

const cartRoutes = router;
export default cartRoutes;