const els = {
  location: document.getElementById('location'),
  days: document.getElementById('days'),
  status: document.getElementById('status'),
  cards: document.getElementById('cards'),
  canvas: document.getElementById('chart'),
};

let chart = null;

async function loadLocations() {
  const res = await fetch('/api/locations');
  const list = await res.json();
  els.location.innerHTML = list
    .map((loc) => `<option value="${loc.id}">${loc.name}</option>`)
    .join('');
}

function statCard(label, value) {
  return `<div class="card"><span>${label}</span><strong>${value}</strong></div>`;
}

function render(data) {
  els.cards.innerHTML = [
    statCard('Total rainfall', `${data.totalMm} mm`),
    statCard('Average per day', `${data.averageDailyMm} mm`),
    statCard('Rainy days (≥ 1 mm)', `${data.wetDays} of ${data.days}`),
    statCard('Wettest day', data.maxDay ? `${data.maxDay.mm} mm (${data.maxDay.date})` : '—'),
  ].join('');

  const config = {
    type: 'bar',
    data: {
      labels: data.monthly.map((m) => m.month),
      datasets: [
        {
          label: 'Monthly rainfall (mm)',
          data: data.monthly.map((m) => m.mm),
          backgroundColor: '#3b82f6',
          borderRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      scales: { y: { beginAtZero: true, title: { display: true, text: 'mm' } } },
    },
  };

  if (chart) chart.destroy();
  chart = new Chart(els.canvas, config);
}

async function update() {
  els.status.textContent = 'Loading…';
  els.cards.innerHTML = '';

  try {
    const params = new URLSearchParams({ location: els.location.value, days: els.days.value });
    const res = await fetch(`/api/rainfall?${params}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    els.status.textContent = `${data.location}: ${data.start} to ${data.end}`;
    render(data);
  } catch (err) {
    els.status.textContent = `Error: ${err.message}`;
  }
}

els.location.addEventListener('change', update);
els.days.addEventListener('change', update);

loadLocations().then(update);
