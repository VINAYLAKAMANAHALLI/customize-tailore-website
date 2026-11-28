import { logError } from "../utils/logger.js";

/**
 * Centralized Express error handling middleware.
 */
const errorHandler = (err, req, res, _next) => {
  const isDev = process.env.NODE_ENV !== "production";
  logError(err, req);

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Something went wrong!";

  // Mongoose ValidationError
  if (err.name === "ValidationError") {
    statusCode = 400;
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    message = messages.join(", ") || "Validation failed";
  }

  // Mongoose CastError (invalid ObjectId, etc.)
  else if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid ID";
  }

  // MongoDB duplicate key error
  else if (err.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(err.keyValue || {});
    message = fields.length
      ? `Duplicate value for ${fields.join(", ")}`
      : "Duplicate entry";
  }

  // Multer upload error
  else if (err.name === "MulterError") {
    statusCode = 400;
  }

  // JWT errors
  else if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Invalid or expired token";
  }

  // Multer custom fileFilter error
  else if (
    statusCode === 500 &&
    typeof message === "string" &&
    message.includes("images are allowed")
  ) {
    statusCode = 400;
  }

  const response = { message };
  if (isDev && err.stack) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

export default errorHandler;
