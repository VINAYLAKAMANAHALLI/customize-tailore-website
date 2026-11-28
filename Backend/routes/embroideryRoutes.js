import express from "express";
import {
  trackEmbroideryOrder,
  createEmbroideryOrder,
  getAllEmbroideryOrders,
  updateEmbroideryStatus,
  updateEmbroideryOrder,
  deleteEmbroideryOrder,
} from "../controllers/embroideryController.js";
import authMiddleware from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import {
  validateEmbroideryOrder,
  validateEmbroideryStatus,
} from "../validators/validators.js";

const router = express.Router();

// Public routes
router.get("/track/:trackingId", trackEmbroideryOrder);

// Admin routes
router.post(
  "/create",
  authMiddleware,
  validate((body) => validateEmbroideryOrder(body, { isUpdate: false })),
  createEmbroideryOrder
);
router.get("/", authMiddleware, getAllEmbroideryOrders);
router.patch(
  "/:id/status",
  authMiddleware,
  validate(validateEmbroideryStatus),
  updateEmbroideryStatus
);
router.put(
  "/:id",
  authMiddleware,
  validate((body) => validateEmbroideryOrder(body, { isUpdate: true })),
  updateEmbroideryOrder
);
router.delete("/:id", authMiddleware, deleteEmbroideryOrder);

export default router;
