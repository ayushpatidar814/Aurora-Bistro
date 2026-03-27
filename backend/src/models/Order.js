import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem", required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, max: 50 },
    imageUrl: { type: String, default: "" }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: { type: [orderItemSchema], required: true },
    shippingAddress: {
      line1: { type: String, required: true, trim: true, maxlength: 120 },
      line2: { type: String, trim: true, maxlength: 120, default: "" },
      city: { type: String, required: true, trim: true, maxlength: 80 },
      state: { type: String, trim: true, maxlength: 80, default: "" },
      postalCode: { type: String, required: true, trim: true, maxlength: 20 },
      country: { type: String, trim: true, maxlength: 80, default: "" }
    },
    payment: {
      method: { type: String, enum: ["card", "cod"], required: true },
      paymentToken: { type: String, default: "" },
      status: { type: String, enum: ["paid", "pending", "failed"], default: "paid" }
    },
    notes: { type: String, maxlength: 500, default: "" },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, required: true, min: 0, default: 0 },
    tax: { type: Number, required: true, min: 0, default: 0 },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["placed", "processing", "delivered", "cancelled"],
      default: "placed"
    }
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);
export { Order };

