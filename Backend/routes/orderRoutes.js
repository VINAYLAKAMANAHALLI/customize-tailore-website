import express from "express";
import Order from "../models/Order.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();

// ========== PUBLIC ROUTES ==========

// PUBLIC ORDER TRACKING (must be before GET /:id)
router.get("/track/:orderId", async (req, res) => {
  try {
    const rawId = req.params.orderId?.trim();
    if (!rawId) {
      return res
        .status(404)
        .json({ message: "Order not found. Please check your Order ID." });
    }

    const escaped = rawId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const order = await Order.findOne({
      orderId: { $regex: new RegExp(`^${escaped}$`, "i") },
    }).populate("customer", "name");

    if (!order) {
      return res
        .status(404)
        .json({ message: "Order not found. Please check your Order ID." });
    }

    res.json({
      orderId: order.orderId,
      customerName: order.customer?.name || "Valued Customer",
      dressType: order.dressType,
      workType: order.workType,
      status: order.status,
      orderDate: order.orderDate,
      deliveryDate: order.deliveryDate,
      price: order.price,
      advance: order.advance,
      balance: order.balance,
      isUrgent: order.isUrgent,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== ADMIN-ONLY ORDER ROUTES ==========

// DASHBOARD STATS - for admin dashboard overview (placed before GET /:id)
router.get("/stats/overview", authMiddleware, async (req, res) => {
  try {
    const [
      totalOrders,
      pendingOrders,
      cuttingOrders,
      stitchingOrders,
      readyOrders,
      deliveredOrders,
      allOrders,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: "Pending" }),
      Order.countDocuments({ status: "Cutting" }),
      Order.countDocuments({ status: "Stitching" }),
      Order.countDocuments({ status: "Ready" }),
      Order.countDocuments({ status: "Delivered" }),
      Order.find({}, "price advance balance"),
    ]);

    const totalRevenue = allOrders.reduce((sum, o) => sum + (o.price || 0), 0);
    const totalCollected = allOrders.reduce((sum, o) => sum + (o.advance || 0), 0);
    const totalPending = allOrders.reduce((sum, o) => sum + (o.balance || 0), 0);

    res.json({
      totalOrders,
      pendingOrders,
      cuttingOrders,
      stitchingOrders,
      inProgressOrders: cuttingOrders + stitchingOrders,
      readyOrders,
      deliveredOrders,
      totalRevenue,
      totalCollected,
      totalPending,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// CREATE ORDER
router.post("/create", authMiddleware, async (req, res) => {
  try {
    const year = new Date().getFullYear();
    const count = await Order.countDocuments();
    let seq = count + 1;
    let orderId = `ORD-${year}-${String(seq).padStart(3, "0")}`;

    while (await Order.exists({ orderId })) {
      seq += 1;
      orderId = `ORD-${year}-${String(seq).padStart(3, "0")}`;
    }

    const order = new Order({
      ...req.body,
      orderId,
    });

    order.balance = (Number(order.price) || 0) - (Number(order.advance) || 0);

    await order.save();

    res.status(201).json({
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET ALL ORDERS (with customer details)
router.get("/", authMiddleware, async (req, res) => {
  try {
    const { status } = req.query; // Optional filter: ?status=Pending
    const filter = {};

    if (status) {
      filter.status = status;
    }

    const orders = await Order.find(filter)
      .populate("customer", "name phone customerId")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET SINGLE ORDER
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      "customer",
      "name phone customerId address measurements"
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// UPDATE ORDER STATUS
router.patch("/:id/status", authMiddleware, async (req, res) => {
  try {
    const { status } = req.body; // "Pending", "Cutting", "Stitching", "Ready", "Delivered"

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json({ message: `Order status updated to ${status}`, order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// UPDATE ORDER (full edit)
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const updateData = { ...req.body };

    // Recalculate balance if price or advance changed
    if (updateData.price !== undefined || updateData.advance !== undefined) {
      const existing = await Order.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Order not found" });
      }
      const price = Number(updateData.price ?? existing.price) || 0;
      const advance = Number(updateData.advance ?? existing.advance) || 0;
      updateData.balance = price - advance;
    }

    const order = await Order.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json({ message: "Order updated", order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE ORDER
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json({ message: "Order deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
