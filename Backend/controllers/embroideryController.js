import EmbroideryOrder from "../models/EmbroideryOrder.js";
import Customer from "../models/Customer.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import cache from "../utils/cache.js";

/**
 * Public embroidery order tracking by trackingId (cached for 30s).
 */
export const trackEmbroideryOrder = asyncHandler(async (req, res) => {
  const rawId = req.params.trackingId?.trim();
  if (!rawId) {
    throw new AppError("Order not found. Please check your Tracking ID.", 404);
  }

  const cacheKey = `embroidery:track:${rawId.toLowerCase()}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    return res.json(cached);
  }

  const escaped = rawId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const emb = await EmbroideryOrder.findOne({
    trackingId: { $regex: new RegExp(`^${escaped}$`, "i") },
  }).populate("customer", "name");

  if (!emb) {
    throw new AppError("Order not found. Please check your Tracking ID.", 404);
  }

  const payload = {
    orderId: emb.trackingId,
    trackingId: emb.trackingId,
    orderType: "embroidery",
    customerName: emb.customer?.name || "Valued Customer",
    workCategory: emb.workCategory,
    dressType: emb.workCategory,
    workType: `Design #${emb.designNumber}`,
    designNumber: emb.designNumber,
    width: emb.width,
    height: emb.height,
    blouseColor: emb.blouseColor,
    sareeColor: emb.sareeColor,
    threadCombination: emb.threadCombination,
    status: emb.status,
    orderDate: emb.orderDate,
    deliveryDate: emb.deliveryDate,
    price: emb.price,
    advance: emb.advance,
    balance: emb.balance,
    isUrgent: false,
  };

  cache.set(cacheKey, payload, 30);
  res.json(payload);
});

/**
 * Create a new embroidery/aari work order.
 */
export const createEmbroideryOrder = asyncHandler(async (req, res) => {
  const year = new Date().getFullYear();
  const count = await EmbroideryOrder.countDocuments();
  let seq = count + 1;
  let trackingId = `EMB-${year}-${String(seq).padStart(3, "0")}`;

  while (await EmbroideryOrder.exists({ trackingId })) {
    seq += 1;
    trackingId = `EMB-${year}-${String(seq).padStart(3, "0")}`;
  }

  const price = Number(req.body.price) || 0;
  const advance = Number(req.body.advance) || 0;

  const order = new EmbroideryOrder({
    ...req.body,
    trackingId,
    price,
    advance,
    balance: price - advance,
  });

  await order.save();

  res.status(201).json({
    message: "Embroidery order created successfully",
    order,
  });
});

/**
 * Get all embroidery orders with optional workCategory, status, search filters and ?page=&limit= pagination.
 */
export const getAllEmbroideryOrders = asyncHandler(async (req, res) => {
  const { workCategory, status } = req.query;
  const search = req.query.search?.trim();
  const filter = {};

  if (workCategory) {
    filter.workCategory = workCategory;
  }

  if (status) {
    filter.status = status;
  }

  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    const matchingCustomers = await Customer.find({
      $or: [{ name: regex }, { phone: regex }],
    })
      .select("_id")
      .lean();
    const customerIds = matchingCustomers.map((c) => c._id);

    filter.$or = [
      { trackingId: regex },
      { designNumber: regex },
      { blouseColor: regex },
      { sareeColor: regex },
      { threadCombination: regex },
      ...(customerIds.length > 0 ? [{ customer: { $in: customerIds } }] : []),
    ];
  }

  if (req.query.page !== undefined) {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      EmbroideryOrder.find(filter)
        .populate("customer", "name phone customerId")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      EmbroideryOrder.countDocuments(filter),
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

  const orders = await EmbroideryOrder.find(filter)
    .populate("customer", "name phone customerId")
    .sort({ createdAt: -1 })
    .lean();

  res.json(orders);
});

/**
 * Update embroidery order status.
 */
export const updateEmbroideryStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const order = await EmbroideryOrder.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  );

  if (!order) {
    throw new AppError("Embroidery order not found", 404);
  }

  cache.del("embroidery:track:");
  cache.del("order:track:");

  res.json({ message: `Embroidery order status updated to ${status}`, order });
});

/**
 * Full embroidery order update.
 */
export const updateEmbroideryOrder = asyncHandler(async (req, res) => {
  const updateData = { ...req.body };

  if (updateData.price !== undefined || updateData.advance !== undefined) {
    const existing = await EmbroideryOrder.findById(req.params.id);
    if (!existing) {
      throw new AppError("Embroidery order not found", 404);
    }
    const price = Number(updateData.price ?? existing.price) || 0;
    const advance = Number(updateData.advance ?? existing.advance) || 0;
    if (advance > price) {
      throw new AppError("Advance cannot exceed price", 400);
    }
    updateData.balance = price - advance;
  }

  const order = await EmbroideryOrder.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  });

  if (!order) {
    throw new AppError("Embroidery order not found", 404);
  }

  cache.del("embroidery:track:");
  cache.del("order:track:");

  res.json({ message: "Embroidery order updated", order });
});

/**
 * Delete an embroidery order.
 */
export const deleteEmbroideryOrder = asyncHandler(async (req, res) => {
  const order = await EmbroideryOrder.findByIdAndDelete(req.params.id);
  if (!order) {
    throw new AppError("Embroidery order not found", 404);
  }

  cache.del("embroidery:track:");
  cache.del("order:track:");

  res.json({ message: "Embroidery order deleted" });
});
