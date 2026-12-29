const Library = require('../models/library');
const ExpressError = require('../utils/ExpressError');
const { geocodeAddress } = require('../utils/geocoder');
const { isLibraryOpenNow } = require('../utils/libraryHours');
const { deleteCloudinaryImage } = require('../config/cloudinary');

function serializeLibrary(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject({ virtuals: true }) : doc;
  const reviews = Array.isArray(obj.reviews) ? obj.reviews : [];
  const populatedReviews = reviews.filter((r) => r && typeof r === 'object' && typeof r.rating === 'number');
  const reviewCount = populatedReviews.length || reviews.length;
  const avgRating =
    populatedReviews.length > 0
      ? Number(
          (populatedReviews.reduce((sum, r) => sum + r.rating, 0) / populatedReviews.length).toFixed(1)
        )
      : 0;

  return {
    id: String(obj._id),
    name: obj.name,
    type: obj.type,
    location: obj.location,
    city: obj.city || '',
    region: obj.region || '',
    description: obj.description,
    website: obj.website || '',
    librarianAndStaff: obj.librarianAndStaff || '',
    operatingDays: obj.operatingDays || [],
    openTime: obj.openTime || '08:00',
    closeTime: obj.closeTime || '17:00',
    openNow: isLibraryOpenNow(obj),
    amenities: obj.amenities || [],
    images: (obj.images || []).map((img) => ({
      url: img.url,
      filename: img.filename,
      thumbnail: img.thumbnail || img.url,
    })),
    geometry: obj.geometry,
    author:
      obj.author && typeof obj.author === 'object'
        ? { id: String(obj.author._id), username: obj.author.username }
        : { id: String(obj.author), username: 'Community' },
    reviews: populatedReviews.map((r) => ({
      id: String(r._id),
      body: r.body,
      rating: r.rating,
      createdAt: r.createdAt,
      author:
        r.author && typeof r.author === 'object'
          ? { id: String(r.author._id), username: r.author.username }
          : { id: String(r.author), username: 'Reader' },
    })),
    reviewCount,
    avgRating,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function mapUploadedImages(files = []) {
  return files
    .filter((f) => f.path && f.filename)
    .map((f) => ({
      url: f.path,
      filename: f.filename,
    }));
}

module.exports.index = async (req, res) => {
  const { q, type, openNow, page = '1', limit = '50' } = req.query;
  const filter = {};

  if (type && type !== 'All') {
    filter.type = String(type);
  }

  if (q && String(q).trim()) {
    const regex = new RegExp(escapeRegex(String(q).trim()), 'i');
    filter.$or = [{ name: regex }, { location: regex }, { city: regex }, { region: regex }];
  }

  const pageNum = Math.max(1, Number.parseInt(String(page), 10) || 1);
  const limitNum = Math.min(100, Math.max(1, Number.parseInt(String(limit), 10) || 50));

  const docs = await Library.find(filter)
    .populate('author', 'username')
    .populate({ path: 'reviews', select: 'rating body createdAt author', populate: { path: 'author', select: 'username' } })
    .sort({ createdAt: -1 });

  let libraries = docs.map(serializeLibrary);

  if (String(openNow) === 'true') {
    libraries = libraries.filter((lib) => lib.openNow);
  }

  const total = libraries.length;
  const start = (pageNum - 1) * limitNum;
  const paginated = libraries.slice(start, start + limitNum);

  res.json({
    libraries: paginated,
    meta: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
};

module.exports.show = async (req, res, next) => {
  const library = await Library.findById(req.params.id)
    .populate('author', 'username')
    .populate({
      path: 'reviews',
      options: { sort: { createdAt: -1 } },
      populate: { path: 'author', select: 'username' },
    });

  if (!library) {
    return next(new ExpressError(404, 'Library not found'));
  }

  return res.json({ library: serializeLibrary(library) });
};

module.exports.create = async (req, res) => {
  const { latitude, longitude, deleteImages: _ignored, ...fields } = req.body;

  const geometry =
    typeof latitude === 'number' && typeof longitude === 'number'
      ? { type: 'Point', coordinates: [longitude, latitude] }
      : await geocodeAddress(`${fields.name}, ${fields.location}`);

  const library = new Library({
    ...fields,
    geometry,
    author: req.user._id,
    images: mapUploadedImages(req.files),
  });

  await library.save();
  await library.populate('author', 'username');

  res.status(201).json({ library: serializeLibrary(library) });
};

module.exports.update = async (req, res) => {
  const { latitude, longitude, deleteImages = [], ...fields } = req.body;
  const library = req.library;

  const locationChanged = fields.location && fields.location !== library.location;
  Object.assign(library, fields);

  if (typeof latitude === 'number' && typeof longitude === 'number') {
    library.geometry = { type: 'Point', coordinates: [longitude, latitude] };
  } else if (locationChanged) {
    library.geometry = await geocodeAddress(`${library.name}, ${library.location}`);
  }

  const newImages = mapUploadedImages(req.files);
  if (newImages.length > 0) {
    library.images.push(...newImages);
  }

  if (Array.isArray(deleteImages) && deleteImages.length > 0) {
    const deleteSet = new Set(deleteImages);
    library.images = library.images.filter((img) => !deleteSet.has(img.filename));
    await Promise.all(deleteImages.map((filename) => deleteCloudinaryImage(filename)));
  }

  await library.save();
  await library.populate('author', 'username');
  await library.populate({
    path: 'reviews',
    options: { sort: { createdAt: -1 } },
    populate: { path: 'author', select: 'username' },
  });

  res.json({ library: serializeLibrary(library) });
};

module.exports.remove = async (req, res) => {
  const library = await Library.findByIdAndDelete(req.params.id);
  if (library && Array.isArray(library.images)) {
    await Promise.all(library.images.map((img) => deleteCloudinaryImage(img.filename)));
  }
  res.json({ message: 'Library deleted' });
};