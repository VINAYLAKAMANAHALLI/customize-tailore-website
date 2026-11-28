/**
 * Validation middleware factory.
 * Runs a validator function against req.body and returns 400 on failure.
 * @param {Function} validatorFn
 * @returns {Function} Express middleware
 */
const validate = (validatorFn) => (req, res, next) => {
  const errors = validatorFn(req.body || {}, req);
  if (Array.isArray(errors) && errors.length > 0) {
    return res.status(400).json({
      message: errors[0],
      errors,
    });
  }
  next();
};

export default validate;
