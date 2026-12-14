const ARCHIVE_URL = 'https://archive-api.open-meteo.com/v1/archive';
// The archive lags behind real time, so the most recent days are not yet available.
const ARCHIVE_DELAY_DAYS = 5;

export const LOCATIONS = {
  jakarta: { name: 'Jakarta', latitude: -6.2088, longitude: 106.8456 },
  bogor: { name: 'Bogor', latitude: -6.595, longitude: 106.8166 },
  bandung: { name: 'Bandung', latitude: -6.9175, longitude: 107.6191 },
  tasikmalaya: { name: 'Tasikmalaya', latitude: -7.3274, longitude: 108.2207 },
  denpasar: { name: 'Denpasar', latitude: -8.6705, longitude: 115.2126 },
};

const formatDate = (d) => d.toISOString().slice(0, 10);

const round1 = (n) => Math.round(n * 10) / 10;

/**
 * Returns the start and end dates (YYYY-MM-DD) for a window of `days` days
 * that ends at the last date available in the archive.
 */
export function getDateRange(days, today = new Date()) {
  const end = new Date(today);
  end.setUTCDate(end.getUTCDate() - ARCHIVE_DELAY_DAYS);

  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - (days - 1));

  return { start: formatDate(start), end: formatDate(end) };
}

/**
 * Turns parallel arrays of dates and daily precipitation (mm) into summary statistics.
 * `null` values (missing data) are ignored.
 */
export function summarize(dates, values) {
  const points = dates
    .map((date, i) => ({ date, mm: values[i] }))
    .filter((p) => typeof p.mm === 'number');

  const total = points.reduce((sum, p) => sum + p.mm, 0);
  const wetDays = points.filter((p) => p.mm >= 1).length;
  const maxDay = points.reduce((best, p) => (!best || p.mm > best.mm ? p : best), null);

  const monthlyTotals = {};
  for (const p of points) {
    const key = p.date.slice(0, 7);
    monthlyTotals[key] = (monthlyTotals[key] ?? 0) + p.mm;
  }

  return {
    days: points.length,
    totalMm: round1(total),
    averageDailyMm: points.length ? round1(total / points.length) : 0,
    wetDays,
    maxDay: maxDay ? { date: maxDay.date, mm: round1(maxDay.mm) } : null,
    monthly: Object.entries(monthlyTotals).map(([month, mm]) => ({ month, mm: round1(mm) })),
  };
}

/** Fetches daily precipitation from Open-Meteo and returns a summary. */
export async function fetchRainfall({ latitude, longitude, start, end, fetchImpl = fetch }) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    start_date: start,
    end_date: end,
    daily: 'precipitation_sum',
    timezone: 'Asia/Jakarta',
  });

  const res = await fetchImpl(`${ARCHIVE_URL}?${params}`);
  if (!res.ok) {
    throw new Error(`Open-Meteo responded with status ${res.status}`);
  }

  const data = await res.json();
  if (!data.daily?.time || !data.daily?.precipitation_sum) {
    throw new Error('Unexpected response format from Open-Meteo');
  }

  return summarize(data.daily.time, data.daily.precipitation_sum);
}
