import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";

/**
 * Register a new admin.
 * If an admin already exists, requires either a valid JWT or matching ADMIN_SETUP_KEY.
 */
export const register = asyncHandler(async (req, res) => {
  const { email, password, setupKey } = req.body;

  const adminCount = await Admin.countDocuments();
  if (adminCount > 0) {
    const hasValidSetupKey =
      Boolean(process.env.ADMIN_SETUP_KEY) &&
      setupKey === process.env.ADMIN_SETUP_KEY;

    let hasValidJwt = false;
    const token = req.headers.authorization?.split(" ")[1];
    if (token) {
      try {
        jwt.verify(token, process.env.JWT_SECRET);
        hasValidJwt = true;
      } catch {
        hasValidJwt = false;
      }
    }

    if (!hasValidSetupKey && !hasValidJwt) {
      throw new AppError("Admin registration is closed", 403);
    }
  }

  const existingAdmin = await Admin.findOne({ email: email.trim().toLowerCase() });
  if (existingAdmin) {
    throw new AppError("Admin already exists", 400);
  }

  if (password.length < 6) {
    throw new AppError("Password must be at least 6 characters", 400);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const admin = new Admin({
    email: email.trim().toLowerCase(),
    password: hashedPassword,
  });

  await admin.save();

  res.status(201).json({
    message: "Admin registered successfully",
  });
});

/**
 * Login admin and issue JWT.
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const admin = await Admin.findOne({
    $or: [{ email: normalizedEmail }, { email: email.trim() }],
  });

  if (!admin) {
    throw new AppError("Invalid Email", 400);
  }

  const isMatch = await bcrypt.compare(password, admin.password);
  if (!isMatch) {
    throw new AppError("Invalid Password", 400);
  }

  const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  res.status(200).json({
    message: "Login successful",
    token,
    admin: {
      id: admin._id,
      email: admin.email,
    },
  });
});

/**
 * Get current authenticated admin profile.
 */
export const getMe = asyncHandler(async (req, res) => {
  const admin = await Admin.findById(req.adminId).select("-password");
  if (!admin) {
    throw new AppError("Admin not found", 404);
  }
  res.json({ admin });
});

/**
 * Change password for authenticated admin.
 */
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const admin = await Admin.findById(req.adminId);
  if (!admin) {
    throw new AppError("Admin not found", 404);
  }

  const isMatch = await bcrypt.compare(currentPassword, admin.password);
  if (!isMatch) {
    throw new AppError("Current password is incorrect", 400);
  }

  admin.password = await bcrypt.hash(newPassword, 10);
  await admin.save();

  res.json({ message: "Password updated successfully" });
});
