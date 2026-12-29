const test = require('node:test');
const assert = require('node:assert/strict');
const { isLibraryOpenNow } = require('../utils/libraryHours');

const sampleLibrary = {
  operatingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  openTime: '08:00',
  closeTime: '17:00',
};

test('returns true during operating hours in Asia/Manila', () => {
  // 2026-12-28 is a Monday; 10:30+08:00 is inside 08:00-17:00
  assert.equal(isLibraryOpenNow(sampleLibrary, '2026-12-28T10:30:00+08:00'), true);
});

test('returns false before opening and at closing time', () => {
  assert.equal(isLibraryOpenNow(sampleLibrary, '2026-12-28T07:59:00+08:00'), false);
  assert.equal(isLibraryOpenNow(sampleLibrary, '2026-12-28T17:00:00+08:00'), false);
});

test('returns false on closed days', () => {
  // 2026-12-27 is a Sunday
  assert.equal(isLibraryOpenNow(sampleLibrary, '2026-12-27T11:00:00+08:00'), false);
});
