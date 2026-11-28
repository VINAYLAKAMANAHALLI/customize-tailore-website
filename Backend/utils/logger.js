/**
 * Environment-aware logger for testing/development error diagnostics.
 */
export const logError = (err, req = null) => {
  if (process.env.NODE_ENV !== "production") {
    const method = req?.method || "N/A";
    const url = req?.originalUrl || req?.url || "N/A";
    console.error(`[DEV] ${method} ${url} -> ${err.message}`);
    if (err.stack) {
      console.error(err.stack);
    }
  }
};

export const logInfo = (message) => {
  if (process.env.NODE_ENV !== "production") {
    console.log(`[DEV] ${message}`);
  }
};

export default { logError, logInfo };
