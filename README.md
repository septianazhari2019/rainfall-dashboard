# Rainfall Dashboard

A fullstack web app that shows daily rainfall history for several Indonesian cities. The backend fetches data from the [Open-Meteo Historical Weather API](https://open-meteo.com/en/docs/historical-weather-api), computes summary statistics, and serves them to a responsive frontend with an interactive chart.

## Features

- Choose a city (Jakarta, Bogor, Bandung, Tasikmalaya, Denpasar) and a period (30, 90 or 365 days)
- Summary cards: total rainfall, average per day, rainy days, and the wettest day
- Monthly rainfall bar chart (Chart.js)
- Light and dark color scheme support
- No API key required

## Tech stack

- **Backend:** Node.js, Express
- **Frontend:** Vanilla HTML, CSS and JavaScript, Chart.js
- **Testing:** Node's built-in test runner (`node:test`)
- **Data source:** Open-Meteo Historical Weather API

## Getting started

### Prerequisites

- Node.js 18 or newer

### Installation

```bash
git clone https://github.com/septianazhari2019/rainfall-dashboard.git
cd rainfall-dashboard
npm install
```

### Run

```bash
npm start
```

Then open http://localhost:3000 in your browser. To use another port, set the `PORT` environment variable, for example `PORT=8080 npm start`.

### Test

```bash
npm test
```

## API

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/locations` | List of available locations |
| GET | `/api/rainfall?location=jakarta&days=90` | Rainfall summary for a location. `days` must be 30, 90 or 365. |

Example response (shortened):

```json
{
  "location": "Jakarta",
  "start": "2026-09-16",
  "end": "2026-12-09",
  "days": 85,
  "totalMm": 412.3,
  "averageDailyMm": 4.9,
  "wetDays": 52,
  "maxDay": { "date": "2026-11-02", "mm": 58.1 },
  "monthly": [
    { "month": "2026-09", "mm": 40.2 },
    { "month": "2026-10", "mm": 161.4 }
  ]
}
```

## Project structure

```
rainfall-dashboard/
├── public/              # Frontend (HTML, CSS, JS)
│   ├── index.html
│   ├── app.js
│   └── style.css
├── src/
│   ├── rainfall.js      # Data fetching and statistics (pure, testable functions)
│   ├── rainfall.test.js # Unit tests
│   └── server.js        # Express server and API routes
├── package.json
└── README.md
```

## Notes and design decisions

- **Data delay:** The archive is updated with a delay of about five days, so the window always ends five days before today.
- **Separation of concerns:** Statistics are computed in pure functions in `rainfall.js`, which makes them easy to test without network access.
- **Input validation:** The server accepts only known locations and periods, so arbitrary values are never sent to the external API.
- **Rainy day definition:** A day counts as rainy when precipitation is at least 1 mm.

## Possible improvements

- Add a custom coordinate search with a map (Leaflet)
- Cache API responses to reduce external requests
- Export the data as CSV
- Deploy to Render or Railway

## License

MIT
