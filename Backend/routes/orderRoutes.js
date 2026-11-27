import express from "express";
import Order from "../models/Order.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();


// ========== ALL ORDER ROUTES ARE ADMIN-ONLY ==========

// CREATE ORDER
router.post("/create", authMiddleware, async (req, res) => {
  try {
    const count = await Order.countDocuments();

    const order = new Order({
      orderId: `ORD-${new Date().getFullYear()}-${count + 1}`,
      ...req.body,
    });

    order.balance = order.price - order.advance;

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
      "name phone customerId address"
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
    const { status } = req.body; // "Pending", "In Progress", "Ready", "Delivered"

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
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
      const price = updateData.price ?? existing.price;
      const advance = updateData.advance ?? existing.advance;
      updateData.balance = price - advance;
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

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


// DASHBOARD STATS - for admin dashboard overview
router.get("/stats/overview", authMiddleware, async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({ status: "Pending" });
    const inProgressOrders = await Order.countDocuments({ status: "In Progress" });
    const readyOrders = await Order.countDocuments({ status: "Ready" });
    const deliveredOrders = await Order.countDocuments({ status: "Delivered" });

    // Total revenue
    const allOrders = await Order.find({}, "price advance balance");
    const totalRevenue = allOrders.reduce((sum, o) => sum + (o.price || 0), 0);
    const totalCollected = allOrders.reduce((sum, o) => sum + (o.advance || 0), 0);
    const totalPending = allOrders.reduce((sum, o) => sum + (o.balance || 0), 0);

    res.json({
      totalOrders,
      pendingOrders,
      inProgressOrders,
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

export default router;
