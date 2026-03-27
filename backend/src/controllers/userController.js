import { AppError } from "../utils/AppError.js";
import { User } from "../models/User.js";
import { createAuditLog } from "../services/auditTrail.js";

async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select("_id name email phone address role");
    if (!user) return next(new AppError(404, "User not found"));

    return res.json({
      success: true,
      data: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        address: user.address || {},
        role: user.role
      }
    });
  } catch (err) {
    return next(err);
  }
}

async function updateMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select("_id name email phone address role");
    if (!user) return next(new AppError(404, "User not found"));

    const { name, phone, address } = req.body;
    if (typeof name !== "undefined") user.name = name;
    if (typeof phone !== "undefined") user.phone = phone;
    if (typeof address !== "undefined") user.address = address;

    await user.save();

    await createAuditLog({
      action: "PROFILE_UPDATED",
      userId: String(user._id),
      ip: req.ip,
      userAgent: req.get("user-agent"),
      meta: { fieldsUpdated: Object.keys(req.body) }
    });

    return res.json({
      success: true,
      data: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        address: user.address || {},
        role: user.role
      }
    });
  } catch (err) {
    return next(err);
  }
}

export { getMe, updateMe };

