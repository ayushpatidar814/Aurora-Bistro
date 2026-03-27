import { Order } from "../models/Order.js";

async function getAllOrders(req, res, next) {
  try {
    // Extend later with filters (status/date range/pagination).
    const orders = await Order.find({})
      .sort({ createdAt: -1 })
      .limit(200);
    return res.json({ success: true, data: orders });
  } catch (err) {
    return next(err);
  }
}

const adminController = { getAllOrders };
export default adminController;

