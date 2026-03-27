import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    line1: { type: String, trim: true },
    line2: { type: String, trim: true, default: "" },
    city: { type: String, trim: true },
    state: { type: String, trim: true, default: "" },
    postalCode: { type: String, trim: true },
    country: { type: String, trim: true, default: "" }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, select: false },
    phone: { type: String, trim: true, default: "" },
    address: { type: addressSchema, default: () => ({}) },
    role: { type: String, enum: ["customer", "admin"], default: "customer" },
    googleId: { type: String, default: "", index: true }
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export { User };

