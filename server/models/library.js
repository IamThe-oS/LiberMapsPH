const mongoose = require('mongoose');
const Review = require('./review');

const { Schema } = mongoose;

const LIBRARY_TYPES = ['Public', 'School', 'Special', 'Research'];
const OPERATING_DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const ImageSchema = new Schema(
  {
    url: { type: String, required: true },
    filename: { type: String, required: true },
  },
  { _id: false }
);

ImageSchema.virtual('thumbnail').get(function () {
  if (this.url && this.url.includes('/upload/')) {
    return this.url.replace('/upload/', '/upload/w_400,q_auto,f_auto/');
  }
  return this.url;
});

const LibrarySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: LIBRARY_TYPES,
      required: true,
      index: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      default: '',
      trim: true,
      index: true,
    },
    region: {
      type: String,
      default: '',
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    website: {
      type: String,
      default: '',
      trim: true,
    },
    librarianAndStaff: {
      type: String,
      default: '',
      trim: true,
    },
    operatingDays: {
      type: [String],
      enum: OPERATING_DAYS,
      default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    },
    openTime: {
      type: String,
      default: '08:00',
    },
    closeTime: {
      type: String,
      default: '17:00',
    },
    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [ImageSchema],
      default: [],
    },
    geometry: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reviews: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Review',
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

LibrarySchema.index({ geometry: '2dsphere' });
LibrarySchema.index({ name: 'text', location: 'text', city: 'text', description: 'text' });

LibrarySchema.post('findOneAndDelete', async function (doc) {
  if (doc && doc.reviews && doc.reviews.length > 0) {
    await Review.deleteMany({ _id: { $in: doc.reviews } });
  }
});

const Library = mongoose.model('Library', LibrarySchema);

module.exports = Library;
module.exports.LIBRARY_TYPES = LIBRARY_TYPES;
module.exports.OPERATING_DAYS = OPERATING_DAYS;