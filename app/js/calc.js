export const DEFAULT_SETTINGS = {
  pots: [
    {id: 'essentials', name: 'Noodzakelijk', percent: 50},
    {id: 'growth', name: 'Groei', percent: 25},
    {id: 'stability', name: 'Stabiliteit', percent: 15},
    {id: 'fun', name: 'Plezier', percent: 10},
  ],
  oldNames: {},
};
export const DEFAULT_PARTS = DEFAULT_SETTINGS.pots.map(({id, percent}) => ({id, percent}));
export const MAX_POTS = 10;

// Centen rechtstreeks uit de tekst, zodat er geen kommagetallen aan te pas komen.
export function parseAmount(text) {
  const match = /^(\d{1,9})(?:[.,](\d{1,2}))?$/.exec(String(text).replace(/[\s€]/g, ''));
  if (!match) return null;
  const cents = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return cents > 0 ? cents : null;
}

// Restcenten gaan naar het eerste potje.
export function split(cents, parts = DEFAULT_PARTS) {
  const pots = Object.fromEntries(parts.map(p => [p.id, Math.floor((cents * p.percent) / 100)]));
  pots[parts[0].id] += cents - Object.values(pots).reduce((a, b) => a + b, 0);
  return pots;
}

export function totals(entries) {
  const pots = {};
  let income = 0;
  for (const entry of entries) {
    income += entry.cents;
    for (const [id, part] of Object.entries(split(entry.cents, entry.parts))) pots[id] = (pots[id] ?? 0) + part;
  }
  return {income, pots};
}

// Alle huidige potjes, gevolgd door verwijderde potjes waar in deze periode geld in zit.
// Het percentage is null als de inkomsten van de periode het niet eens zijn.
export function potRows(entries, settings) {
  const {pots} = totals(entries);
  const current = new Map(settings.pots.map(p => [p.id, p]));
  const ids = [...current.keys(), ...Object.keys(pots).filter(id => !current.has(id) && pots[id] > 0)];
  return ids.map(id => {
    const shares = new Set(entries.map(e => (e.parts ?? DEFAULT_PARTS).find(p => p.id === id)?.percent ?? 0));
    // Een potje dat in geen enkele inkomst van de periode voorkomt, krijgt geen "0%".
    const percent = shares.size === 0 ? current.get(id).percent : shares.size === 1 ? [...shares][0] || null : null;
    return {id, name: current.get(id)?.name ?? settings.oldNames[id] ?? 'Verwijderd potje', percent, cents: pots[id] ?? 0};
  });
}

// Vroegere Engelse standaardnamen. Alleen een ongewijzigde naam wordt vertaald.
const ENGLISH = {essentials: 'Essentials', growth: 'Growth', stability: 'Stability', fun: 'Fun money'};

export function translateNames({pots, oldNames}) {
  const used = new Set(pots.map(p => p.name.trim().toLowerCase()));
  const dutch = (id, name) => {
    const standard = DEFAULT_SETTINGS.pots.find(p => p.id === id);
    return name === ENGLISH[id] && standard && !used.has(standard.name.toLowerCase()) ? standard.name : name;
  };
  return {
    pots: pots.map(p => ({...p, name: dutch(p.id, p.name)})),
    oldNames: Object.fromEntries(Object.entries(oldNames).map(([id, name]) => [id, dutch(id, name)])),
  };
}

const SUGGESTIONS = ['Vakantie', 'Noodfonds', 'Cadeaus'];

export function suggestions(pots) {
  const used = new Set(pots.map(p => p.name.trim().toLowerCase()));
  return SUGGESTIONS.filter(name => !used.has(name.toLowerCase()));
}

export const isColor = s => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s);

// Zwart of wit, wat het meeste contrast geeft op deze kleur (relatieve helderheid volgens WCAG).
export function textOn(color) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(color.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#0b0b0b' : '#ffffff';
}

export function yearOverview(entries, year) {
  return Array.from({length: 12}, (_, i) => {
    const month = `${year}-${pad(i + 1)}`;
    return {month, income: totals(entriesIn(entries, month)).income};
  });
}

export function potsError(pots) {
  if (pots.length < 1) return 'Voeg minstens één potje toe.';
  if (pots.length > MAX_POTS) return `Je kunt hoogstens ${MAX_POTS} potjes hebben.`;
  const names = pots.map(p => p.name.trim().toLowerCase());
  if (names.some(n => n === '' || n.length > 30)) return 'Geef elk potje een naam van hoogstens 30 tekens.';
  if (new Set(names).size !== names.length) return 'Elk potje moet een andere naam hebben.';
  if (pots.some(p => !Number.isInteger(p.percent) || p.percent < 1)) return 'Gebruik hele percentages van minstens 1.';
  const sum = pots.reduce((a, p) => a + p.percent, 0);
  return sum === 100 ? null : `Samen moet het 100% zijn, nu is het ${sum}%.`;
}

export function sharesDiffer(a, b) {
  const key = pots => pots.map(p => `${p.id}:${p.percent}`).sort().join();
  return key(a) !== key(b);
}

// Nieuwe potjes instellen; namen van verdwenen potjes blijven bekend voor de geschiedenis.
export function replacePots(settings, pots, oldNames = {}) {
  const names = {...oldNames, ...settings.oldNames, ...Object.fromEntries(settings.pots.map(p => [p.id, p.name]))};
  for (const pot of pots) delete names[pot.id];
  return {pots: pots.map(({id, name, percent}) => ({id, name: name.trim(), percent})), oldNames: names};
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
