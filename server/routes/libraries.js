const express = require('express');
const libraries = require('../controllers/libraries');
const catchAsync = require('../utils/catchAsync');
const { isLoggedIn, isLibraryAuthor } = require('../middleware/auth');
const { validateLibrary, validateObjectId } = require('../middleware/validate');
const { upload } = require('../config/cloudinary');

const router = express.Router();

router
  .route('/')
  .get(catchAsync(libraries.index))
  .post(isLoggedIn, upload.array('images', 5), validateLibrary, catchAsync(libraries.create));

router
  .route('/:id')
  .get(validateObjectId('id'), catchAsync(libraries.show))
  .put(
    validateObjectId('id'),
    isLoggedIn,
    isLibraryAuthor,
    upload.array('images', 5),
    validateLibrary,
    catchAsync(libraries.update)
  )
  .delete(validateObjectId('id'), isLoggedIn, isLibraryAuthor, catchAsync(libraries.remove));

module.exports = router;