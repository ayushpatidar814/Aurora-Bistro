import { AppError } from "../utils/AppError.js";
import { MenuItem } from "../models/MenuItem.js";
import { Order } from "../models/Order.js";
import { createAuditLog } from "../services/auditTrail.js";
import { processPayment } from "../services/paymentService.js";
import { Cart } from "../models/Cart.js";
import mongoose from "mongoose";

async function create(req, res, next) {
  try {
    const userId = req.user.id;
    const { items, shippingAddress, payment, notes } = req.body;

    // Verify items and build a consistent snapshot.
    const menuIds = items.map((i) => i.menuItemId);
    const menuItems = await MenuItem.find({ _id: { $in: menuIds }, isAvailable: true });
    const byId = new Map(menuItems.map((m) => [String(m._id), m]));

    if (menuItems.length !== menuIds.length) {
      return next(new AppError(400, "One or more menu items are unavailable"));
    }

    const orderItems = items.map((i) => {
      const m = byId.get(i.menuItemId);
      return {
        menuItemId: m._id,
        name: m.name,
        price: m.price,
        quantity: i.quantity,
        imageUrl: m.imageUrl
      };
    });

    const subtotal = orderItems.reduce((sum, it) => sum + it.price * it.quantity, 0);
    const deliveryFee = subtotal > 0 ? 5 : 0;
    const tax = Math.round(subtotal * 0.08 * 100) / 100;

    const total = Math.round((subtotal + deliveryFee + tax) * 100) / 100;

    const paymentResult = await processPayment({
      method: payment.method,
      paymentToken: payment.paymentToken,
      amount: total,
      currency: "USD"
    });

    const order = await Order.create({
      userId,
      items: orderItems,
      shippingAddress,
      payment: {
        method: payment.method,
        paymentToken: payment.paymentToken || "",
        status: paymentResult.status
      },
      notes: notes || "",
      subtotal,
      deliveryFee,
      tax,
      total,
      status: "placed"
    });

    const cart = await Cart.findOneAndUpdate(
      { userId: new mongoose.Types.ObjectId(userId) },
      { $set: { items: [] }},
      { new: true }
    );

    await createAuditLog({
      action: "ORDER_PLACED",
      userId: String(userId),
      ip: req.ip,
      userAgent: req.get("user-agent"),
      meta: { orderId: String(order._id), total }
    });

    return res.status(201).json({ success: true, data: order });
  } catch (err) {
    return next(err);
  }
}

async function getUserOrders(req, res, next) {
  try {
    const orders = await Order.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);
      
    return res.json({ success: true, data: orders });
  } catch (err) {
    return next(err);
  }
}

export { create, getUserOrders };

