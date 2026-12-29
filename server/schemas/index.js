const BaseJoi = require('joi');
const sanitizeHtml = require('sanitize-html');
const { LIBRARY_TYPES, OPERATING_DAYS } = require('../models/library');

const escapeHtmlExtension = (joi) => ({
  type: 'string',
  base: joi.string(),
  messages: {
    'string.escapeHTML': '{{#label}} must not include HTML markup',
  },
  rules: {
    escapeHTML: {
      validate(value, helpers) {
        const clean = sanitizeHtml(value, {
          allowedTags: [],
          allowedAttributes: {},
        });
        if (clean !== value) {
          return helpers.error('string.escapeHTML', { value });
        }
        return clean;
      },
    },
  },
});

const Joi = BaseJoi.extend(escapeHtmlExtension);

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const librarySchema = Joi.object({
  name: Joi.string().trim().min(2).max(140).required().escapeHTML(),
  type: Joi.string()
    .valid(...LIBRARY_TYPES)
    .required(),
  location: Joi.string().trim().min(3).max(240).required().escapeHTML(),
  city: Joi.string().trim().max(100).allow('').escapeHTML(),
  region: Joi.string().trim().max(100).allow('').escapeHTML(),
  description: Joi.string().trim().min(10).max(2000).required().escapeHTML(),
  website: Joi.string().uri({ scheme: ['http', 'https'] }).allow('').max(300),
  librarianAndStaff: Joi.string().trim().max(120).allow('').escapeHTML(),
  operatingDays: Joi.array().items(Joi.string().valid(...OPERATING_DAYS)),
  openTime: Joi.string().pattern(TIME_PATTERN).default('08:00'),
  closeTime: Joi.string().pattern(TIME_PATTERN).default('17:00'),
  amenities: Joi.array().items(Joi.string().trim().max(60).escapeHTML()).max(20),
  latitude: Joi.number().min(-90).max(90),
  longitude: Joi.number().min(-180).max(180),
  deleteImages: Joi.array().items(Joi.string().max(300)),
});

const reviewSchema = Joi.object({
  rating: Joi.number().integer().min(1).max(5).required(),
  body: Joi.string().trim().min(3).max(1000).required().escapeHTML(),
});

const registerSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(128).required(),
});

const loginSchema = Joi.object({
  username: Joi.string().trim().min(1).required(),
  password: Joi.string().min(1).required(),
});

module.exports = {
  librarySchema,
  reviewSchema,
  registerSchema,
  loginSchema,
};
