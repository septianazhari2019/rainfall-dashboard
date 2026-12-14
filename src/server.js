import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCATIONS, getDateRange, fetchRainfall } from './rainfall.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const ALLOWED_DAYS = [30, 90, 365];

const app = express();

app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/locations', (req, res) => {
  res.json(Object.entries(LOCATIONS).map(([id, loc]) => ({ id, name: loc.name })));
});

app.get('/api/rainfall', async (req, res) => {
  const location = LOCATIONS[req.query.location];
  const days = Number(req.query.days ?? 90);

  if (!location) {
    return res.status(400).json({ error: 'Unknown location.' });
  }
  if (!ALLOWED_DAYS.includes(days)) {
    return res.status(400).json({ error: 'Period must be 30, 90 or 365 days.' });
  }

  try {
    const range = getDateRange(days);
    const summary = await fetchRainfall({
      latitude: location.latitude,
      longitude: location.longitude,
      ...range,
    });
    res.json({ location: location.name, ...range, ...summary });
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: 'Could not fetch weather data. Please try again later.' });
  }
});

app.listen(PORT, () => {
  console.log(`Rainfall dashboard running at http://localhost:${PORT}`);
});
