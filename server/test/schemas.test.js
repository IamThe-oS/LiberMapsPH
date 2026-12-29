const test = require('node:test');
const assert = require('node:assert/strict');
const { librarySchema, reviewSchema } = require('../schemas');

test('librarySchema accepts a valid library payload', () => {
  const { error } = librarySchema.validate({
    name: 'National Library of the Philippines',
    type: 'Public',
    location: 'T.M. Kalaw St, Ermita, Manila',
    description: 'Official national library with public reading rooms.',
    operatingDays: ['Monday', 'Tuesday'],
    openTime: '08:00',
    closeTime: '17:00',
  });
  assert.equal(error, undefined);
});

test('librarySchema rejects HTML/XSS markup', () => {
  const { error } = librarySchema.validate({
    name: '<script>alert(1)</script>Library',
    type: 'Public',
    location: 'Manila',
    description: 'A safe description long enough to pass.',
  });
  assert.ok(error);
  assert.match(error.message, /HTML/);
});

test('reviewSchema enforces rating between 1 and 5', () => {
  const low = reviewSchema.validate({ rating: 0, body: 'Too low' });
  const high = reviewSchema.validate({ rating: 6, body: 'Too high' });
  const ok = reviewSchema.validate({ rating: 5, body: 'Great quiet study room.' });
  assert.ok(low.error);
  assert.ok(high.error);
  assert.equal(ok.error, undefined);
});
