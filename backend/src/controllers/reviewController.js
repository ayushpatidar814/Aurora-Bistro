import { Review } from "../models/Review.js";
import { MenuItem } from "../models/MenuItem.js";
import { AppError } from "../utils/AppError.js";

async function createOrUpdateReview(req, res, next) {
  try {
    const { rating, comment } = req.body;
    const { id: menuItemId } = req.params;

    const menuItem = await MenuItem.findById(menuItemId);
    if (!menuItem || !menuItem.isAvailable) return next(new AppError(404, "Menu item not found"));

    const userId = req.user.id;

    const updated = await Review.findOneAndUpdate(
      { userId, menuItemId },
      { rating, comment: comment || "" },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    // Recompute rating stats (simple & safe for MVP).
    const agg = await Review.aggregate([
      { $match: { menuItemId: menuItem._id } },
      {
        $group: {
          _id: "$menuItemId",
          avg: { $avg: "$rating" },
          count: { $sum: 1 }
        }
      }
    ]);

    const stats = agg[0] || { avg: 0, count: 0 };
    menuItem.ratingAvg = Math.round(stats.avg * 10) / 10;
    menuItem.ratingCount = stats.count;
    await menuItem.save();

    return res.json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

export { createOrUpdateReview };

