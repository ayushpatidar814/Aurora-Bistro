import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema({
  menuItemId: String,
  name: String,
  price: Number,
  imageUrl: String,
  quantity: Number
});

const cartSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    unique: true
  },
  items: [cartItemSchema]
}, { timestamps: true });

export const Cart = mongoose.model("Cart", cartSchema);