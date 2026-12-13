export const POTS = [
  {id: 'essentials', name: 'Essentials', percent: 50},
  {id: 'growth', name: 'Growth', percent: 25},
  {id: 'stability', name: 'Stability', percent: 15},
  {id: 'fun', name: 'Fun money', percent: 10},
];

// Centen rechtstreeks uit de tekst, zodat er geen kommagetallen aan te pas komen.
export function parseAmount(text) {
  const match = /^(\d{1,9})(?:[.,](\d{1,2}))?$/.exec(String(text).replace(/[\s€]/g, ''));
  if (!match) return null;
  const cents = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return cents > 0 ? cents : null;
}

export function split(cents) {
  const pots = Object.fromEntries(POTS.map(p => [p.id, Math.floor((cents * p.percent) / 100)]));
  pots.essentials += cents - Object.values(pots).reduce((a, b) => a + b, 0);
  return pots;
}

export function totals(entries) {
  const pots = Object.fromEntries(POTS.map(p => [p.id, 0]));
  let income = 0;
  for (const entry of entries) {
    income += entry.cents;
    for (const [id, part] of Object.entries(split(entry.cents))) pots[id] += part;
  }
  return {income, pots};
}

export function isValidDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const date = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(s);
}

const pad = n => String(n).padStart(2, '0');

// Lokale datum: toISOString() zou vlak na middernacht de vorige dag geven.
export function todayISO(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function shiftMonth(month, delta) {
  const [year, m] = month.split('-').map(Number);
  const index = year * 12 + (m - 1) + delta;
  return `${Math.floor(index / 12)}-${pad((index % 12) + 1)}`;
}

export function entriesIn(entries, prefix) {
  return entries.filter(e => e.date.startsWith(prefix)).sort((a, b) => b.date.localeCompare(a.date));
}

const euro = new Intl.NumberFormat('nl-BE', {style: 'currency', currency: 'EUR'});
export const formatEuro = cents => euro.format(cents / 100);
