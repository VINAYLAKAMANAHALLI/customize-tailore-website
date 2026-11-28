import Order from "../models/Order.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import cache from "../utils/cache.js";

/**
 * Public order tracking by Order ID (cached for 30s).
 */
export const trackOrder = asyncHandler(async (req, res) => {
  const rawId = req.params.orderId?.trim();
  if (!rawId) {
    throw new AppError("Order not found. Please check your Order ID.", 404);
  }

  const cacheKey = `order:track:${rawId.toLowerCase()}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    return res.json(cached);
  }

  const escaped = rawId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const order = await Order.findOne({
    orderId: { $regex: new RegExp(`^${escaped}$`, "i") },
  }).populate("customer", "name");

  if (!order) {
    throw new AppError("Order not found. Please check your Order ID.", 404);
  }

  const payload = {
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
  };

  cache.set(cacheKey, payload, 30);
  res.json(payload);
});

/**
 * Admin dashboard overview stats using MongoDB aggregation (cached for 30s).
 */
export const getOverviewStats = asyncHandler(async (req, res) => {
  const cacheKey = "orders:stats:overview";
  const cached = cache.get(cacheKey);
  if (cached) {
    return res.json(cached);
  }

  const [agg] = await Order.aggregate([
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        pendingOrders: {
          $sum: { $cond: [{ $eq: ["$status", "Pending"] }, 1, 0] },
        },
        cuttingOrders: {
          $sum: { $cond: [{ $eq: ["$status", "Cutting"] }, 1, 0] },
        },
        stitchingOrders: {
          $sum: { $cond: [{ $eq: ["$status", "Stitching"] }, 1, 0] },
        },
        readyOrders: {
          $sum: { $cond: [{ $eq: ["$status", "Ready"] }, 1, 0] },
        },
        deliveredOrders: {
          $sum: { $cond: [{ $eq: ["$status", "Delivered"] }, 1, 0] },
        },
        totalRevenue: { $sum: { $ifNull: ["$price", 0] } },
        totalCollected: { $sum: { $ifNull: ["$advance", 0] } },
        totalPending: { $sum: { $ifNull: ["$balance", 0] } },
      },
    },
  ]);

  const cuttingOrders = agg?.cuttingOrders || 0;
  const stitchingOrders = agg?.stitchingOrders || 0;

  const stats = {
    totalOrders: agg?.totalOrders || 0,
    pendingOrders: agg?.pendingOrders || 0,
    cuttingOrders,
    stitchingOrders,
    inProgressOrders: cuttingOrders + stitchingOrders,
    readyOrders: agg?.readyOrders || 0,
    deliveredOrders: agg?.deliveredOrders || 0,
    totalRevenue: agg?.totalRevenue || 0,
    totalCollected: agg?.totalCollected || 0,
    totalPending: agg?.totalPending || 0,
  };

  cache.set(cacheKey, stats, 30);
  res.json(stats);
});

/**
 * Create a new order.
 */
export const createOrder = asyncHandler(async (req, res) => {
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

  cache.del("orders:stats:");

  res.status(201).json({
    message: "Order created successfully",
    order,
  });
});

/**
 * Get all orders with optional status filter and optional ?page=&limit= pagination.
 */
export const getAllOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status) {
    filter.status = status;
  }

  if (req.query.page !== undefined) {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate("customer", "name phone customerId")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Order.countDocuments(filter),
    ]);

    return res.json({
      data: orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  }

  const orders = await Order.find(filter)
    .populate("customer", "name phone customerId")
    .sort({ createdAt: -1 });

  res.json(orders);
});

/**
 * Get a single order by ID.
 */
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate(
    "customer",
    "name phone customerId address measurements"
  );

  if (!order) {
    throw new AppError("Order not found", 404);
  }

  res.json(order);
});

/**
 * Update order status.
 */
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  );

  if (!order) {
    throw new AppError("Order not found", 404);
  }

  cache.del("orders:stats:");
  cache.del("order:track:");

  res.json({ message: `Order status updated to ${status}`, order });
});

/**
 * Full order update.
 */
export const updateOrder = asyncHandler(async (req, res) => {
  const updateData = { ...req.body };

  if (updateData.price !== undefined || updateData.advance !== undefined) {
    const existing = await Order.findById(req.params.id);
    if (!existing) {
      throw new AppError("Order not found", 404);
    }
    const price = Number(updateData.price ?? existing.price) || 0;
    const advance = Number(updateData.advance ?? existing.advance) || 0;
    if (advance > price) {
      throw new AppError("Advance cannot exceed price", 400);
    }
    updateData.balance = price - advance;
  }

  const order = await Order.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  });

  if (!order) {
    throw new AppError("Order not found", 404);
  }

  cache.del("orders:stats:");
  cache.del("order:track:");

  res.json({ message: "Order updated", order });
});

/**
 * Delete an order.
 */
export const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findByIdAndDelete(req.params.id);
  if (!order) {
    throw new AppError("Order not found", 404);
  }

  cache.del("orders:stats:");
  cache.del("order:track:");

  res.json({ message: "Order deleted" });
});
