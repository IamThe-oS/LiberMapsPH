const { DateTime } = require('luxon');

const PH_ZONE = 'Asia/Manila';

function toMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return null;
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(timeStr.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

/**
 * Pure helper to evaluate whether a library is currently open in Asia/Manila time.
 * Accepts an optional `now` Date/ISO/DateTime for deterministic unit tests.
 */
function isLibraryOpenNow(library, now = DateTime.now()) {
  const dt = DateTime.isDateTime(now)
    ? now.setZone(PH_ZONE)
    : now instanceof Date
      ? DateTime.fromJSDate(now, { zone: PH_ZONE })
      : DateTime.fromISO(String(now), { zone: PH_ZONE });

  if (!dt.isValid) return false;

  const days = Array.isArray(library?.operatingDays) ? library.operatingDays : [];
  if (!days.includes(dt.weekdayLong)) {
    return false;
  }

  const openMin = toMinutes(library?.openTime);
  const closeMin = toMinutes(library?.closeTime);
  if (openMin === null || closeMin === null) return false;

  const currentMin = dt.hour * 60 + dt.minute;
  // Handle standard same-day hours as well as overnight schedules.
  if (closeMin >= openMin) {
    return currentMin >= openMin && currentMin < closeMin;
  }
  return currentMin >= openMin || currentMin < closeMin;
}

module.exports = {
  PH_ZONE,
  toMinutes,
  isLibraryOpenNow,
};
