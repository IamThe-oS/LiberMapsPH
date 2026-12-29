const mongoose = require('mongoose');
const env = require('../config/env');
const Library = require('../models/library');
const Review = require('../models/review');
const User = require('../models/user');
const seedLibraries = require('./libraries');

async function seed() {
  await mongoose.connect(env.MONGODB_URI);
  console.log('Connected to MongoDB for seeding');

  let demoUser = await User.findOne({ username: 'librarian' });
  if (!demoUser) {
    demoUser = await User.register(
      new User({ username: 'librarian', email: 'librarian@libermaps.ph' }),
      'libermaps123'
    );
    console.log('Created seed user: librarian / libermaps123');
  }

  await Review.deleteMany({});
  await Library.deleteMany({});

  for (const item of seedLibraries) {
    const library = await Library.create({
      ...item,
      author: demoUser._id,
    });

    const sampleReview = await Review.create({
      body: `Clean reading environment and helpful staff at ${item.name}.`,
      rating: 5,
      author: demoUser._id,
    });

    library.reviews.push(sampleReview._id);
    await library.save();
  }

  console.log(`Seeded ${seedLibraries.length} Philippine libraries.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
