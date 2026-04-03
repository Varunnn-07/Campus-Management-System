/**
 * Simple request body validation middleware.
 * Usage: validate(['email', 'password', 'role'])
 */
const validate = (requiredFields) => {
  return (req, res, next) => {
    const missing = [];
    for (const field of requiredFields) {
      if (req.body[field] === undefined || req.body[field] === null || req.body[field] === '') {
        missing.push(field);
      }
    }
    if (missing.length > 0) {
      return res.status(400).json({
        error: 'Validation failed. Missing required fields.',
        missing,
      });
    }
    next();
  };
};

module.exports = validate;
