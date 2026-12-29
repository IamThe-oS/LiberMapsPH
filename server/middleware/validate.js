const mongoose = require('mongoose');
const ExpressError = require('../utils/ExpressError');
const {
  librarySchema,
  reviewSchema,
  registerSchema,
  loginSchema,
} = require('../schemas');

function validateBody(schema) {
  return (req, _res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });
    if (error) {
      const msg = error.details.map((el) => el.message).join('; ');
      return next(new ExpressError(400, msg));
    }
    req.body = value;
    return next();
  };
}

function validateObjectId(paramName = 'id') {
  return (req, _res, next) => {
    const value = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(value)) {
      return next(new ExpressError(404, `Invalid ${paramName}`));
    }
    return next();
  };
}

/**
 * Coerce JSON-stringified or comma-separated multipart/form-data fields
 * into arrays before Joi validation runs.
 */
function normalizeLibraryFormBody(req, _res, next) {
  const arrayFields = ['operatingDays', 'amenities', 'deleteImages'];
  for (const field of arrayFields) {
    const raw = req.body?.[field];
    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          req.body[field] = parsed;
          continue;
        }
      } catch {
        // Not JSON; fall through to comma-split.
      }
      req.body[field] = raw
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }
  return next();
}

module.exports = {
  validateLibrary: [normalizeLibraryFormBody, validateBody(librarySchema)],
  validateReview: validateBody(reviewSchema),
  validateRegister: validateBody(registerSchema),
  validateLogin: validateBody(loginSchema),
  validateObjectId,
};
