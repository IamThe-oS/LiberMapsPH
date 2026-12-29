const Library = require('../models/library');
const Review = require('../models/review');
const ExpressError = require('../utils/ExpressError');
const catchAsync = require('../utils/catchAsync');

function isLoggedIn(req, _res, next) {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return next(new ExpressError(401, 'You must be signed in to perform this action'));
  }
  return next();
}

const isLibraryAuthor = catchAsync(async (req, _res, next) => {
  const { id } = req.params;
  const library = await Library.findById(id);
  if (!library) {
    return next(new ExpressError(404, 'Library not found'));
  }
  if (!library.author.equals(req.user._id)) {
    return next(new ExpressError(403, 'You do not have permission to modify this library'));
  }
  req.library = library;
  return next();
});

const isReviewAuthor = catchAsync(async (req, _res, next) => {
  const { reviewId } = req.params;
  const review = await Review.findById(reviewId);
  if (!review) {
    return next(new ExpressError(404, 'Review not found'));
  }
  if (!review.author.equals(req.user._id)) {
    return next(new ExpressError(403, 'You do not have permission to delete this review'));
  }
  req.review = review;
  return next();
});

module.exports = {
  isLoggedIn,
  isLibraryAuthor,
  isReviewAuthor,
};
