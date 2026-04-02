import express from "express";
import { z } from "zod";

import { validateBody, validateQuery, validateParams } from "../middlewares/validate.js";
import { authRequired } from "../middlewares/auth.js";
import { requireAdmin } from "../middlewares/requireAdmin.js";
import { create, getAll, getById, update, removeMenu } from "../controllers/menuController.js";
import { createOrUpdateReview } from "../controllers/reviewController.js";
import { upload } from "../middlewares/multer.js";

const router = express.Router();

router.get(
  "/",
  validateQuery(
    z.object({
      category: z.enum(["starters", "main", "desserts"]).optional(),
      q: z.string().trim().min(1).max(80).optional(),
      minPrice: z.coerce.number().nonnegative().optional(),
      page: z.coerce.number().int().positive().default(1),
      limit: z.coerce.number().int().min(1).max(50).default(12),
      sort: z.enum(["rating", "price_asc", "price_desc", "newest"]).optional()
    })
  ),
  getAll
);

router.get(
  "/:id",
  validateParams(z.object({ id: z.string().min(1) })),
  getById
);

// Admin CRUD
router.post(
  "/",
  authRequired,
  requireAdmin,
  upload.single("image"),
  validateBody(
    z.object({
      name: z.string().min(1).max(120),
      description: z.string().min(1).max(1200),
      price: z.coerce.number().nonnegative(),
      category: z.enum(["starters", "main", "desserts"]),
      isAvailable: z.coerce.boolean().optional()
    })
  ),
  create
);

router.put(
  "/:id",
  authRequired,
  requireAdmin,
  upload.single("image"),
  validateParams(z.object({ id: z.string().min(1) })),
  validateBody(
    z.object({
      name: z.string().min(1).max(120).optional(),
      description: z.string().min(1).max(1200).optional(),
      price: z.coerce.number().nonnegative().optional(),
      category: z.enum(["starters", "main", "desserts"]).optional(),
      isAvailable: z.coerce.boolean().optional()
    })
  ),
  update
);

router.delete(
  "/:id",
  authRequired,
  requireAdmin,
  validateParams(z.object({ id: z.string().min(1) })),
  removeMenu
);

// Reviews (user can add/update their own review)
router.post(
  "/:id/reviews",
  authRequired,
  validateBody(
    z.object({
      rating: z.number().int().min(1).max(5),
      comment: z.string().max(1200).optional()
    })
  ),
  createOrUpdateReview
);

const menuRoutes = router;
export default menuRoutes;

