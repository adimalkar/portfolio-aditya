const RELATIVE_TIME_FORMATTER = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

function parseTimestamp(value) {
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'number') return Number.isFinite(value) ? value : Number.NaN;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length === 0 ? Number.NaN : new Date(trimmed).getTime();
  }
  return Number.NaN;
}

/**
 * Formats a timestamp relative to `now` using `Intl.RelativeTimeFormat`.
 * Returns an empty string when `isoTime` or `now` is missing or invalid.
 *
 * @param {string | number | Date} isoTime
 * @param {string | number | Date} [now]
 * @returns {string}
 */
export function timeConverter(isoTime, now = Date.now()) {
  const currentTime = parseTimestamp(now);
  const targetTime = parseTimestamp(isoTime);
  if (!Number.isFinite(currentTime) || !Number.isFinite(targetTime)) {
    return '';
  }

  const timeDifference = targetTime - currentTime;
  const sign = timeDifference < 0 ? -1 : 1;
  const seconds = Math.floor(Math.abs(timeDifference) / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (seconds === 0) {
    return RELATIVE_TIME_FORMATTER.format(0, 'second');
  } else if (seconds < 60) {
    return RELATIVE_TIME_FORMATTER.format(sign * seconds, 'second');
  } else if (minutes < 60) {
    return RELATIVE_TIME_FORMATTER.format(sign * minutes, 'minute');
  } else if (hours < 24) {
    return RELATIVE_TIME_FORMATTER.format(sign * hours, 'hour');
  } else if (days < 30) {
    return RELATIVE_TIME_FORMATTER.format(sign * days, 'day');
  } else if (days < 365) {
    // Cap at 11 months for days 330..364 so 360-364 days never renders as "this year".
    return RELATIVE_TIME_FORMATTER.format(sign * Math.min(11, months), 'month');
  } else {
    return RELATIVE_TIME_FORMATTER.format(sign * years, 'year');
  }
}