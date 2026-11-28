import express from "express";
import {
  addCustomer,
  getAllCustomers,
  getCustomerById,
  searchCustomerByPhone,
  updateCustomer,
  deleteCustomer,
} from "../controllers/customerController.js";
import authMiddleware from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import {
  validateCustomerCreate,
  validateCustomerUpdate,
} from "../validators/validators.js";

const router = express.Router();

router.post("/add", authMiddleware, validate(validateCustomerCreate), addCustomer);
router.get("/", authMiddleware, getAllCustomers);
router.get("/search/:phone", authMiddleware, searchCustomerByPhone);
router.get("/:id", authMiddleware, getCustomerById);
router.put("/:id", authMiddleware, validate(validateCustomerUpdate), updateCustomer);
router.delete("/:id", authMiddleware, deleteCustomer);

export default router;
