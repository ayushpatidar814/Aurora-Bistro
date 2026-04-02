import mongoose from "mongoose";
import { Cart } from "../models/Cart.js";

// ✅ Helper: validate item
const validateItem = (item) => {
  if (!item) return "Item is required";

  const { menuItemId, name, price, quantity } = item;

  if (!menuItemId) return "menuItemId is required";
  if (!name) return "Item name is required";
  if (price == null || price < 0) return "Valid price required";
  if (!quantity || quantity <= 0) return "Quantity must be greater than 0";

  return null;
};

// ================== GET CART ==================
const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.user.id });

    if (!cart) {
      cart = await Cart.create({ userId: req.user.id, items: [] });
    }

    return res.json({ success: true, data: cart });
  } catch (error) {
    console.error("GET CART ERROR:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// ================== ADD / UPDATE ITEM ==================
const addToCart = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { item } = req.body;

    // ✅ validation
    const validationError = validateItem(item);
    if (validationError) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: validationError });
    }

    let cart = await Cart.findOne({ userId: req.user.id }).session(session);

    if (!cart) {
      cart = await Cart.create(
        [{ userId: req.user.id, items: [] }],
        { session }
      );
      cart = cart[0];
    }

    const existing = cart.items.find(
      (i) => i.menuItemId === item.menuItemId
    );

    if (existing) {
      existing.quantity += item.quantity;

      // ✅ prevent overflow
      if (existing.quantity > 100) {
        existing.quantity = 100;
      }
    } else {
      cart.items.push(item);
    }

    await cart.save({ session });

    await session.commitTransaction();
    session.endSession();

    return res.json({ success: true, data: cart });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error("ADD CART ERROR:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// ================== UPDATE QUANTITY ==================
const updateCartItem = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { menuItemId, quantity } = req.body;

    // ✅ validation
    if (!menuItemId) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: "menuItemId required" });
    }

    if (quantity == null) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: "Quantity required" });
    }

    const cart = await Cart.findOne({ userId: req.user.id }).session(session);

    if (!cart) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: "Cart not found" });
    }

    const itemExists = cart.items.some(
      (i) => i.menuItemId === menuItemId
    );

    if (!itemExists) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: "Item not in cart" });
    }

    if (quantity <= 0) {
      // ✅ remove item
      cart.items = cart.items.filter((i) => i.menuItemId !== menuItemId);
    } else {
      // ✅ update safely
      cart.items = cart.items.map((i) =>
        i.menuItemId === menuItemId
          ? { ...i.toObject(), quantity: Math.min(quantity, 100) }
          : i
      );
    }

    await cart.save({ session });

    await session.commitTransaction();
    session.endSession();

    return res.json({ success: true, data: cart });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error("UPDATE CART ERROR:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

// ================== REMOVE ITEM ==================
const removeCartItem = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { menuItemId } = req.body;

    if (!menuItemId) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: "menuItemId required" });
    }

    const cart = await Cart.findOne({ userId: req.user.id }).session(session);

    if (!cart) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: "Cart not found" });
    }

    const initialLength = cart.items.length;

    cart.items = cart.items.filter(
      (i) => i.menuItemId !== menuItemId
    );

    if (cart.items.length === initialLength) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: "Item not found in cart" });
    }

    await cart.save({ session });

    await session.commitTransaction();
    session.endSession();

    return res.json({ success: true, data: cart });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error("REMOVE CART ERROR:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export { getCart, addToCart, updateCartItem, removeCartItem };