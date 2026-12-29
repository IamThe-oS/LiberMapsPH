const express = require('express');
const reviews = require('../controllers/reviews');
const catchAsync = require('../utils/catchAsync');
const { isLoggedIn, isReviewAuthor } = require('../middleware/auth');
const { validateReview, validateObjectId } = require('../middleware/validate');

const router = express.Router({ mergeParams: true });

router.post(
  '/',
  validateObjectId('id'),
  isLoggedIn,
  validateReview,
  catchAsync(reviews.createReview)
);

router.delete(
  '/:reviewId',
  validateObjectId('id'),
  validateObjectId('reviewId'),
  isLoggedIn,
  isReviewAuthor,
  catchAsync(reviews.deleteReview)
);

module.exports = router;