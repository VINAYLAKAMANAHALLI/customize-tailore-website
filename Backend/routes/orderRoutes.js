import express from "express";
import {
  trackOrder,
  getOverviewStats,
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  updateOrder,
  deleteOrder,
} from "../controllers/orderController.js";
import authMiddleware from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import {
  validateOrderCreate,
  validateOrderUpdate,
  validateOrderStatus,
} from "../validators/validators.js";

const router = express.Router();

// Public routes
router.get("/track/:orderId", trackOrder);

// Admin routes
router.get("/stats/overview", authMiddleware, getOverviewStats);
router.post("/create", authMiddleware, validate(validateOrderCreate), createOrder);
router.get("/", authMiddleware, getAllOrders);
router.get("/:id", authMiddleware, getOrderById);
router.patch(
  "/:id/status",
  authMiddleware,
  validate(validateOrderStatus),
  updateOrderStatus
);
router.put("/:id", authMiddleware, validate(validateOrderUpdate), updateOrder);
router.delete("/:id", authMiddleware, deleteOrder);

export default router;
