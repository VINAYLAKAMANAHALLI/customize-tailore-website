import express from "express";
import Customer from "../models/Customer.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();


// ========== ALL CUSTOMER ROUTES ARE ADMIN-ONLY ==========

// ADD CUSTOMER
router.post("/add", authMiddleware, async (req, res) => {
  try {
    const { name, phone, address, gender, measurements } = req.body;

    // Check existing customer
    const existingCustomer = await Customer.findOne({ phone });

    if (existingCustomer) {
      return res.status(400).json({
        message: "Customer already exists with this phone number",
      });
    }

    // Count customers for auto-ID
    const count = await Customer.countDocuments();

    const customer = new Customer({
      customerId: `CUST-${count + 1}`,
      name,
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
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// GET ALL CUSTOMERS
router.get("/", authMiddleware, async (req, res) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// GET SINGLE CUSTOMER BY ID
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    res.json(customer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// SEARCH CUSTOMER BY PHONE
router.get("/search/:phone", authMiddleware, async (req, res) => {
  try {
    const customer = await Customer.findOne({
      phone: req.params.phone,
    });

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    res.json(customer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// UPDATE CUSTOMER
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { name, phone, address, gender, measurements } = req.body;

    const updateFields = { name, phone, address, gender };
    if (measurements !== undefined) {
      updateFields.measurements = measurements;
    }

    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true }
    );

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    res.json({ message: "Customer updated", customer });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// DELETE CUSTOMER
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    res.json({ message: "Customer deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
