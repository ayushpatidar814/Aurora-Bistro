import { MenuItem } from "../models/MenuItem.js";
import { AppError } from "../utils/AppError.js";
import { createAuditLog } from "../services/auditTrail.js";
import { uploadToCloudinary } from "../utils/uploadToCloudinary.js";

async function getAll(req, res, next) {
  try {
    const {
      category,
      q,
      minPrice,
      page,
      limit,
      sort
    } = req.query;

    const filter = { isAvailable: true };
    if (category) filter.category = category;
    if (typeof minPrice !== "undefined") filter.price = { ...(filter.price || {}), $gte: minPrice };

    if (q) {
      const rx = new RegExp(q, "i");
      filter.$or = [{ name: rx }, { description: rx }];
    }

    const sortObj = {};
    if (sort === "rating") sortObj.ratingAvg = -1;
    if (sort === "price_asc") sortObj.price = 1;
    if (sort === "price_desc") sortObj.price = -1;
    if (sort === "newest" || !sort) sortObj.createdAt = -1;

    const [items, total] = await Promise.all([
      MenuItem.find(filter)
        .sort(sortObj)
        .skip((page - 1) * limit)
        .limit(limit),
      MenuItem.countDocuments(filter)
    ]);

    return res.json({
      success: true,
      data: {
        items,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    return next(err);
  }
}

async function getById(req, res, next) {
  try {
    const { id } = req.params;
    const item = await MenuItem.findOne({ _id: id, isAvailable: true });
    if (!item) return next(new AppError(404, "Menu item not found"));

    return res.json({ success: true, data: item });
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    let imageUrl = "";

    if (req.file) {
      const uploaded = await uploadToCloudinary(req.file.buffer);
      imageUrl = uploaded.secure_url;
    }

    const item = await MenuItem.create({
      ...req.body,
      imageUrl,
      isAvailable: typeof req.body.isAvailable === "boolean" ? req.body.isAvailable : true
    });

    await createAuditLog({
      action: "MENU_CREATED",
      userId: req.user.id,
      ip: req.ip,
      userAgent: req.get("user-agent"),
      meta: { menuItemId: String(item._id) }
    });

    return res.status(201).json({ success: true, data: item });
  } catch (err) {
    return next(err);
  }
}

async function update(req, res, next) {
  try {
    const { id } = req.params;

    const item = await MenuItem.findById(id);
    if (!item) return next(new AppError(404, "Menu item not found"));

    if (req.file) {
      const uploaded = await uploadToCloudinary(req.file.buffer);
      item.imageUrl = uploaded.secure_url;
    }

    Object.assign(item, req.body);
    await item.save();

    return res.json({ success: true, data: item });
  } catch (err) {
    return next(err);
  }
}

async function removeMenu(req, res, next) {
  try {
    const { id } = req.params;
    const result = await MenuItem.findByIdAndDelete(id);
    if (!result) return next(new AppError(404, "Menu item not found"));
    return res.json({ success: true, data: { deletedId: String(id) } });
  } catch (err) {
    return next(err);
  }
}

export { getAll, getById, create, update, removeMenu };

