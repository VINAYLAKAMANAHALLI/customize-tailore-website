/**
 * Strip spaces, dashes, and leading +91 / 91 country code from a phone string.
 */
export const cleanPhone = (phone = "") => {
  const stripped = String(phone)
    .trim()
    .replace(/^(\+91[\s-]?|91(?=\d{10}))/, "");
  return stripped.replace(/\D/g, "");
};

/**
 * Validate a 10-digit Indian mobile number (starts with 6-9).
 */
export const isValidPhone = (phone = "") => {
  const cleaned = cleanPhone(phone);
  return /^[6-9]\d{9}$/.test(cleaned);
};

/**
 * Validate a standard email address.
 */
export const isValidEmail = (email = "") => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
};

/**
 * Validate that a string is a valid http:// or https:// URL.
 */
export const isValidHttpUrl = (url = "") => {
  try {
    const parsed = new URL(String(url).trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

/**
 * Validate non-empty numeric measurement fields are between 0.5 and 100 inches.
 * Ignores `notes` and empty/blank fields.
 */
export const validateMeasurements = (measurements = {}, fieldLabels = {}) => {
  const errors = {};

  for (const [key, rawValue] of Object.entries(measurements || {})) {
    if (key === "notes") continue;
    const str = String(rawValue ?? "").trim();
    if (str === "") continue;

    const num = Number(str);
    const label = fieldLabels[key] || key;
    if (Number.isNaN(num) || num < 0.5 || num > 100) {
      errors[key] = `${label} must be between 0.5 and 100`;
    }
  }

  const firstError = Object.values(errors)[0] || "";
  return {
    valid: Object.keys(errors).length === 0,
    errors,
    message: firstError,
  };
};

const escapeCsvCell = (value) => {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

/**
 * Export an array of row objects to a CSV file download.
 * @param {string} filename
 * @param {Array<Object>} rows
 * @param {Array<{key: string, label: string} | string>} headers
 */
export const exportToCsv = (filename, rows = [], headers = []) => {
  const normalizedHeaders = headers.map((h) =>
    typeof h === "string" ? { key: h, label: h } : h
  );

  const headerLine = normalizedHeaders
    .map((h) => escapeCsvCell(h.label))
    .join(",");

  const dataLines = rows.map((row) =>
    normalizedHeaders.map((h) => escapeCsvCell(row?.[h.key])).join(",")
  );

  const csvContent = "\uFEFF" + [headerLine, ...dataLines].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute(
    "download",
    filename.endsWith(".csv") ? filename : `${filename}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
