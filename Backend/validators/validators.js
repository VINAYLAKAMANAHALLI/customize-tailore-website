export const VALID_ORDER_STATUSES = [
  "Pending",
  "Cutting",
  "Stitching",
  "Ready",
  "Delivered",
];

export const VALID_EMBROIDERY_CATEGORIES = ["Embroidery", "Aari Work"];

export const VALID_EMBROIDERY_STATUSES = [
  "Pending",
  "Tracing",
  "Working",
  "Finishing",
  "Ready",
  "Delivered",
];

export const MEASUREMENT_NUMERIC_FIELDS = [
  "blouseLength",
  "chest",
  "waist",
  "shoulder",
  "sleeveLength",
  "armhole",
  "frontNeck",
  "backNeck",
  "kurtiLength",
  "hip",
  "salwarLength",
];

/**
 * Strip spaces, dashes, parentheses, and leading +91 / 91 country code.
 * @param {string} phone
 * @returns {string}
 */
export const normalizePhone = (phone) => {
  if (typeof phone !== "string" && typeof phone !== "number") return "";
  let cleaned = String(phone).replace(/[\s\-()]/g, "");
  if (cleaned.startsWith("+91")) {
    cleaned = cleaned.slice(3);
  } else if (cleaned.startsWith("91") && cleaned.length === 12) {
    cleaned = cleaned.slice(2);
  }
  return cleaned;
};

/**
 * Validate 10-digit Indian mobile number starting with 6-9.
 * @param {string} phone
 * @returns {boolean}
 */
export const isValidPhone = (phone) => /^[6-9]\d{9}$/.test(normalizePhone(phone));

/**
 * Validate email format.
 * @param {string} email
 * @returns {boolean}
 */
export const isValidEmail = (email) =>
  typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

/**
 * Validate URL starting with http:// or https://.
 * @param {string} url
 * @returns {boolean}
 */
export const isValidUrl = (url) => {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
    return false;
  }
  try {
    new URL(trimmed);
    return true;
  } catch {
    return false;
  }
};

const validateMeasurementsObject = (measurements, errors) => {
  if (measurements === undefined || measurements === null) return;
  if (typeof measurements !== "object" || Array.isArray(measurements)) {
    errors.push("Measurements must be an object");
    return;
  }

  for (const field of MEASUREMENT_NUMERIC_FIELDS) {
    const val = measurements[field];
    if (val === undefined || val === null || String(val).trim() === "") {
      continue;
    }
    const num = Number(val);
    if (Number.isNaN(num) || num < 0.5 || num > 100) {
      errors.push(`${field} must be a number between 0.5 and 100`);
    }
  }
};

export const validateCustomerCreate = (body) => {
  const errors = [];
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (name.length < 2) {
    errors.push("Customer name must be at least 2 characters");
  }
  if (!isValidPhone(body.phone)) {
    errors.push("Please enter a valid 10-digit mobile number");
  }
  validateMeasurementsObject(body.measurements, errors);
  return errors;
};

export const validateCustomerUpdate = (body) => {
  const errors = [];
  if (body.name !== undefined) {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (name.length < 2) {
      errors.push("Customer name must be at least 2 characters");
    }
  }
  if (body.phone !== undefined && !isValidPhone(body.phone)) {
    errors.push("Please enter a valid 10-digit mobile number");
  }
  validateMeasurementsObject(body.measurements, errors);
  return errors;
};

export const validateOrderCreate = (body) => {
  const errors = [];
  const dressType = typeof body.dressType === "string" ? body.dressType.trim() : "";
  if (!dressType) {
    errors.push("Dress type is required");
  }

  const price = Number(body.price);
  if (body.price === undefined || body.price === null || Number.isNaN(price) || price <= 0) {
    errors.push("Price must be greater than 0");
  }

  const advance = body.advance === undefined || body.advance === "" ? 0 : Number(body.advance);
  if (Number.isNaN(advance) || advance < 0) {
    errors.push("Advance cannot be negative");
  } else if (!Number.isNaN(price) && price > 0 && advance > price) {
    errors.push("Advance cannot exceed price");
  }

  if (body.status !== undefined && !VALID_ORDER_STATUSES.includes(body.status)) {
    errors.push(`Status must be one of: ${VALID_ORDER_STATUSES.join(", ")}`);
  }

  if (body.embroideryDetails && typeof body.embroideryDetails === "object") {
    const { designNumber, width, height } = body.embroideryDetails;
    if (designNumber && !/^[A-Za-z0-9\-\s/]+$/.test(String(designNumber).trim())) {
      errors.push("Design number can only contain letters, numbers, spaces, '-' or '/'");
    }
    if (width !== undefined && String(width).trim() !== "") {
      const w = Number(width);
      if (Number.isNaN(w) || w < 0.5 || w > 100) {
        errors.push("Embroidery width must be between 0.5 and 100 inches");
      }
    }
    if (height !== undefined && String(height).trim() !== "") {
      const h = Number(height);
      if (Number.isNaN(h) || h < 0.5 || h > 100) {
        errors.push("Embroidery height must be between 0.5 and 100 inches");
      }
    }
  }

  validateMeasurementsObject(body.measurementsSnapshot, errors);
  return errors;
};

export const validateOrderUpdate = (body) => {
  const errors = [];
  if (body.dressType !== undefined) {
    const dressType = typeof body.dressType === "string" ? body.dressType.trim() : "";
    if (!dressType) {
      errors.push("Dress type cannot be empty");
    }
  }

  const hasPrice = body.price !== undefined;
  const hasAdvance = body.advance !== undefined;
  const price = Number(body.price);
  const advance = Number(body.advance);

  if (hasPrice && (Number.isNaN(price) || price <= 0)) {
    errors.push("Price must be greater than 0");
  }
  if (hasAdvance && (Number.isNaN(advance) || advance < 0)) {
    errors.push("Advance cannot be negative");
  }
  if (hasPrice && hasAdvance && !Number.isNaN(price) && !Number.isNaN(advance) && advance > price) {
    errors.push("Advance cannot exceed price");
  }

  if (body.status !== undefined && !VALID_ORDER_STATUSES.includes(body.status)) {
    errors.push(`Status must be one of: ${VALID_ORDER_STATUSES.join(", ")}`);
  }

  if (body.embroideryDetails && typeof body.embroideryDetails === "object") {
    const { designNumber, width, height } = body.embroideryDetails;
    if (designNumber && !/^[A-Za-z0-9\-\s/]+$/.test(String(designNumber).trim())) {
      errors.push("Design number can only contain letters, numbers, spaces, '-' or '/'");
    }
    if (width !== undefined && String(width).trim() !== "") {
      const w = Number(width);
      if (Number.isNaN(w) || w < 0.5 || w > 100) {
        errors.push("Embroidery width must be between 0.5 and 100 inches");
      }
    }
    if (height !== undefined && String(height).trim() !== "") {
      const h = Number(height);
      if (Number.isNaN(h) || h < 0.5 || h > 100) {
        errors.push("Embroidery height must be between 0.5 and 100 inches");
      }
    }
  }

  validateMeasurementsObject(body.measurementsSnapshot, errors);
  return errors;
};

export const validateOrderStatus = (body) => {
  const errors = [];
  if (!body.status || !VALID_ORDER_STATUSES.includes(body.status)) {
    errors.push(`Status must be one of: ${VALID_ORDER_STATUSES.join(", ")}`);
  }
  return errors;
};

export const validateEmbroideryOrder = (body, { isUpdate = false } = {}) => {
  const errors = [];

  if (!isUpdate || body.workCategory !== undefined) {
    if (!VALID_EMBROIDERY_CATEGORIES.includes(body.workCategory)) {
      errors.push(
        `Work category must be one of: ${VALID_EMBROIDERY_CATEGORIES.join(", ")}`
      );
    }
  }

  if (!isUpdate || body.designNumber !== undefined) {
    const designNumber =
      typeof body.designNumber === "string" ? body.designNumber.trim() : "";
    if (!designNumber) {
      errors.push("Design number is required");
    } else if (!/^[A-Za-z0-9\-\s/]+$/.test(designNumber)) {
      errors.push(
        "Design number can only contain letters, numbers, spaces, hyphens, and slashes"
      );
    }
  }

  for (const dim of ["width", "height"]) {
    const label = dim === "width" ? "Width" : "Height";
    if (!isUpdate || body[dim] !== undefined) {
      const val = Number(body[dim]);
      if (
        body[dim] === undefined ||
        body[dim] === null ||
        body[dim] === "" ||
        Number.isNaN(val) ||
        val < 0.5 ||
        val > 100
      ) {
        errors.push(`${label} must be a number between 0.5 and 100`);
      }
    }
  }

  if (!isUpdate || body.blouseColor !== undefined) {
    const blouseColor =
      typeof body.blouseColor === "string" ? body.blouseColor.trim() : "";
    if (blouseColor.length < 2) {
      errors.push("Blouse color must be at least 2 characters");
    }
  }

  if (!isUpdate || body.sareeColor !== undefined) {
    const sareeColor =
      typeof body.sareeColor === "string" ? body.sareeColor.trim() : "";
    if (sareeColor.length < 2) {
      errors.push("Saree color must be at least 2 characters");
    }
  }

  if (!isUpdate) {
    const price = Number(body.price);
    if (
      body.price === undefined ||
      body.price === null ||
      Number.isNaN(price) ||
      price <= 0
    ) {
      errors.push("Price must be greater than 0");
    }

    const advance =
      body.advance === undefined || body.advance === ""
        ? 0
        : Number(body.advance);
    if (Number.isNaN(advance) || advance < 0) {
      errors.push("Advance cannot be negative");
    } else if (!Number.isNaN(price) && price > 0 && advance > price) {
      errors.push("Advance cannot exceed price");
    }
  } else {
    const hasPrice = body.price !== undefined;
    const hasAdvance = body.advance !== undefined;
    const price = Number(body.price);
    const advance = Number(body.advance);

    if (hasPrice && (Number.isNaN(price) || price <= 0)) {
      errors.push("Price must be greater than 0");
    }
    if (hasAdvance && (Number.isNaN(advance) || advance < 0)) {
      errors.push("Advance cannot be negative");
    }
    if (
      hasPrice &&
      hasAdvance &&
      !Number.isNaN(price) &&
      !Number.isNaN(advance) &&
      advance > price
    ) {
      errors.push("Advance cannot exceed price");
    }
  }

  if (
    body.status !== undefined &&
    !VALID_EMBROIDERY_STATUSES.includes(body.status)
  ) {
    errors.push(
      `Status must be one of: ${VALID_EMBROIDERY_STATUSES.join(", ")}`
    );
  }

  return errors;
};

export const validateEmbroideryStatus = (body) => {
  const errors = [];
  if (!body.status || !VALID_EMBROIDERY_STATUSES.includes(body.status)) {
    errors.push(
      `Status must be one of: ${VALID_EMBROIDERY_STATUSES.join(", ")}`
    );
  }
  return errors;
};

export const validateReview = (body) => {
  const errors = [];
  const customerName =
    typeof body.customerName === "string" ? body.customerName.trim() : "";
  const reviewText =
    typeof body.reviewText === "string" ? body.reviewText.trim() : "";
  const rating = Number(body.rating);

  if (customerName.length < 2) {
    errors.push("Name must be at least 2 characters");
  }
  if (!isValidPhone(body.phone)) {
    errors.push("Please enter a valid 10-digit mobile number");
  }
  if (Number.isNaN(rating) || rating < 1 || rating > 5) {
    errors.push("Rating must be between 1 and 5");
  }
  if (reviewText.length < 10 || reviewText.length > 500) {
    errors.push("Review text must be between 10 and 500 characters");
  }
  return errors;
};

export const validateContact = (body) => {
  const errors = [];
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (name.length < 2) {
    errors.push("Name must be at least 2 characters");
  }
  if (!isValidPhone(body.phone)) {
    errors.push("Please enter a valid 10-digit mobile number");
  }
  if (message.length < 5 || message.length > 500) {
    errors.push("Message must be between 5 and 500 characters");
  }
  return errors;
};

export const validateSettings = (body) => {
  const errors = [];
  if (body.email && String(body.email).trim() !== "" && !isValidEmail(body.email)) {
    errors.push("Please enter a valid email address");
  }
  if (body.phone && String(body.phone).trim() !== "" && !isValidPhone(body.phone)) {
    errors.push("Please enter a valid 10-digit phone number");
  }
  if (body.whatsapp && String(body.whatsapp).trim() !== "" && !isValidPhone(body.whatsapp)) {
    errors.push("Please enter a valid 10-digit WhatsApp number");
  }
  if (
    body.mapEmbedUrl &&
    String(body.mapEmbedUrl).trim() !== "" &&
    !isValidUrl(body.mapEmbedUrl)
  ) {
    errors.push("Map embed URL must start with http:// or https://");
  }
  if (
    body.monthlyRevenueTarget !== undefined &&
    (Number.isNaN(Number(body.monthlyRevenueTarget)) ||
      Number(body.monthlyRevenueTarget) < 0)
  ) {
    errors.push("Monthly revenue target must be a non-negative number");
  }
  if (
    body.monthlyOrdersTarget !== undefined &&
    (Number.isNaN(Number(body.monthlyOrdersTarget)) ||
      Number(body.monthlyOrdersTarget) < 0)
  ) {
    errors.push("Monthly orders target must be a non-negative number");
  }
  return errors;
};

export const validateAuthCredentials = (body) => {
  const errors = [];
  if (!isValidEmail(body.email)) {
    errors.push("Please enter a valid email address");
  }
  if (typeof body.password !== "string" || body.password.length < 1) {
    errors.push("Password is required");
  }
  return errors;
};

export const validateChangePassword = (body) => {
  const errors = [];
  if (typeof body.currentPassword !== "string" || body.currentPassword.length < 1) {
    errors.push("Current password is required");
  }
  if (typeof body.newPassword !== "string" || body.newPassword.length < 6) {
    errors.push("New password must be at least 6 characters");
  }
  return errors;
};
