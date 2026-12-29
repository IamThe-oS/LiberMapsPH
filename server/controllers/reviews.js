const Library = require('../models/library');
const Review = require('../models/review');
const ExpressError = require('../utils/ExpressError');

module.exports.createReview = async (req, res, next) => {
  const library = await Library.findById(req.params.id);
  if (!library) {
    return next(new ExpressError(404, 'Library not found'));
  }

  const review = new Review({
    body: req.body.body,
    rating: req.body.rating,
    author: req.user._id,
  });

  library.reviews.push(review);
  await review.save();
  await library.save();
  await review.populate('author', 'username');

  return res.status(201).json({
    review: {
      id: String(review._id),
      body: review.body,
      rating: review.rating,
      createdAt: review.createdAt,
      author: {
        id: String(review.author._id),
        username: review.author.username,
      },
    },
  });
};

module.exports.deleteReview = async (req, res) => {
  const { id, reviewId } = req.params;
  await Library.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
  await Review.findByIdAndDelete(reviewId);
  res.json({ message: 'Review deleted' });
};
