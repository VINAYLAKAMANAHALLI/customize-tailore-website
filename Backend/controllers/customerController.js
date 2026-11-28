import Customer from "../models/Customer.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import { normalizePhone } from "../validators/validators.js";

/**
 * Add a new customer.
 */
export const addCustomer = asyncHandler(async (req, res) => {
  const { name, address, gender, measurements } = req.body;
  const phone = normalizePhone(req.body.phone);

  const existingCustomer = await Customer.findOne({ phone });
  if (existingCustomer) {
    throw new AppError("Customer already exists with this phone number", 400);
  }

  const count = await Customer.countDocuments();
  let seq = count + 1;
  let customerId = `CUST-${seq}`;
  while (await Customer.exists({ customerId })) {
    seq += 1;
    customerId = `CUST-${seq}`;
  }

  const customer = new Customer({
    customerId,
    name: name.trim(),
    phone,
    address,
    gender,
    ...(measurements !== undefined ? { measurements } : {}),
  });

  await customer.save();

  res.status(201).json({
    message: "Customer added successfully",
    customer,
  });
});

/**
 * Get all customers (supports optional ?search= and ?page=&limit= pagination).
 */
export const getAllCustomers = asyncHandler(async (req, res) => {
  const filter = {};
  const search = req.query.search?.trim();
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [{ name: regex }, { phone: regex }, { customerId: regex }];
  }

  if (req.query.page !== undefined) {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [customers, total] = await Promise.all([
      Customer.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Customer.countDocuments(filter),
    ]);

    return res.json({
      data: customers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  }

  const customers = await Customer.find(filter).sort({ createdAt: -1 }).lean();
  res.json(customers);
});

/**
 * Get a single customer by ID.
 */
export const getCustomerById = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer) {
    throw new AppError("Customer not found", 404);
  }
  res.json(customer);
});

/**
 * Search customer by phone number.
 */
export const searchCustomerByPhone = asyncHandler(async (req, res) => {
  const phone = normalizePhone(req.params.phone);
  const customer = await Customer.findOne({ phone });
  if (!customer) {
    throw new AppError("Customer not found", 404);
  }
  res.json(customer);
});

/**
 * Update a customer by ID.
 */
export const updateCustomer = asyncHandler(async (req, res) => {
  const { name, address, gender, measurements } = req.body;

  const updateFields = {};
  if (name !== undefined) updateFields.name = name.trim();
  if (req.body.phone !== undefined) updateFields.phone = normalizePhone(req.body.phone);
  if (address !== undefined) updateFields.address = address;
  if (gender !== undefined) updateFields.gender = gender;
  if (measurements !== undefined) updateFields.measurements = measurements;

  const customer = await Customer.findByIdAndUpdate(req.params.id, updateFields, {
    new: true,
    runValidators: true,
  });

  if (!customer) {
    throw new AppError("Customer not found", 404);
  }

  res.json({ message: "Customer updated", customer });
});

/**
 * Delete a customer by ID.
 */
export const deleteCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findByIdAndDelete(req.params.id);
  if (!customer) {
    throw new AppError("Customer not found", 404);
  }
  res.json({ message: "Customer deleted" });
});
