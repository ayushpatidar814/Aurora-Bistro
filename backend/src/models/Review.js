import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 1200, default: "" }
  },
  { timestamps: true }
);

reviewSchema.index({ userId: 1, menuItemId: 1 }, { unique: true });

const Review = mongoose.model("Review", reviewSchema);
export { Review };

