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
export const MAX_POTS = 50;

// Lijntekeningen (24x24) waaruit elk potje kan kiezen; 'coin' is het algemene icoon.
export const ICONS = {
  coin: {label: 'Algemeen', path: 'M12 21a9 9 0 100-18 9 9 0 000 18M15 9.5c-.7-1-1.7-1.5-3-1.5-2 0-3 1.8-3 4s1 4 3 4c1.3 0 2.3-.5 3-1.5M7.5 11h5M7.5 13.5h5'},
  home: {label: 'Huis', path: 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6'},
  plant: {label: 'Groei', path: 'M12 21v-9M12 12C12 8 9 6 4 6c0 4 3 6 8 6M12 14c0-4 3-6 8-6 0 4-3 6-8 6'},
  shield: {label: 'Veiligheid', path: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'},
  smile: {label: 'Plezier', path: 'M12 21a9 9 0 100-18 9 9 0 000 18M8 14c1 1.5 2.4 2 4 2s3-.5 4-2M9 9.5v.5M15 9.5v.5'},
  suitcase: {label: 'Vakantie', path: 'M5 8h14a1 1 0 011 1v10a1 1 0 01-1 1H5a1 1 0 01-1-1V9a1 1 0 011-1M9 8V4h6v4M8 8v12M16 8v12'},
  lifebuoy: {label: 'Noodfonds', path: 'M12 21a9 9 0 100-18 9 9 0 000 18M12 15.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9'},
  gift: {label: 'Cadeau', path: 'M5 11h14v9H5zM3 7h18v4H3zM12 7v13M12 7C10 7 7.5 6.5 7.5 4.8S10.5 3 12 7c1.5-4 4.5-3.9 4.5-2.2S14 7 12 7'},
  car: {label: 'Auto', path: 'M4 17v-5l2-6h12l2 6v5zM4 12h16M7 17v3M17 17v3M7.5 14.5h1M15.5 14.5h1'},
  cart: {label: 'Boodschappen', path: 'M3 4h2.5l2.2 11h9.8L20 7H6.3M9 19.5v.5M16.5 19.5v.5'},
  heart: {label: 'Gezondheid', path: 'M12 20s-8-4.6-8-10.5C4 6.500 6 5 8.200 5c1.800 0 3.100 1 3.800 2.300C12.700 6 14 5 15.800 5 18 5 20 6.500 20 9.500 20 15.400 12 20 12 20z'},
  study: {label: 'Studie', path: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6'},
  phone: {label: 'Telefoon', path: 'M8 3h8a1 1 0 011 1v16a1 1 0 01-1 1H8a1 1 0 01-1-1V4a1 1 0 011-1M11 18h2'},
  paw: {label: 'Huisdier', path: 'M6 12.5a1.500 2 0 100-4 1.500 2 0 000 4M9.500 8.500a1.500 2 0 100-4 1.500 2 0 000 4M14.500 8.500a1.500 2 0 100-4 1.500 2 0 000 4M18 12.500a1.500 2 0 100-4 1.500 2 0 000 4M7.500 18c0-2.500 2.500-5.500 4.500-5.500s4.500 3 4.500 5.500c0 2.500-2.500 1-4.500 1s-4.500 1.500-4.500-1z'},
  wallet: {label: 'Portemonnee', path: 'M4 7h15a1 1 0 011 1v11a1 1 0 01-1 1H5a1 1 0 01-1-1V6a2 2 0 012-2h11v3M15.5 13.5h1'},
  shirt: {label: 'Kleding', path: 'M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3c-1 3-7 3-8 0z'},
  food: {label: 'Eten', path: 'M7 3v18M4 3v5a3 3 0 006 0V3M17 21V3c-3 2-4 6-3 10h3'},
  sport: {label: 'Sport', path: 'M6 7v10M3 9.5v5M18 7v10M21 9.5v5M6 12h12'},
  tv: {label: 'Abonnement', path: 'M4 7h16a1 1 0 011 1v11a1 1 0 01-1 1H4a1 1 0 01-1-1V8a1 1 0 011-1M8 3l4 4 4-4M10 11l5 2.5-5 2.5z'},
  wifi: {label: 'Internet', path: 'M2 9c6-5.5 14-5.5 20 0M5.500 13c4-3.500 9-3.500 13 0M9 16.500c2-1.500 4-1.500 6 0M12 20h.01'},
  bolt: {label: 'Energie', path: 'M13 3 5 14h6l-1 7 9-12h-6z'},
  receipt: {label: 'Belastingen', path: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6'},
  chart: {label: 'Beleggen', path: 'M4 4v16h16M8 15l4-5 3 3 5-7'},
  tool: {label: 'Klussen', path: 'M14.500 6.500a4 4 0 015-3L17 6l1 3 3 1 2.500-2.500a4 4 0 01-5.500 5L9 21.500 4.500 17l9-9z'},
  sofa: {label: 'Meubels', path: 'M5 11V8a2 2 0 012-2h10a2 2 0 012 2v3M3 12a2 2 0 014 0v2h10v-2a2 2 0 014 0v6H3zM6 18v2M18 18v2'},
  baby: {label: 'Kinderen', path: 'M12 21a8 8 0 100-16 8 8 0 000 16M12 5c0-2 2-3 3-2M9 12h.01M15 12h.01M9.500 16c1.500 1 3.500 1 5 0'},
  hourglass: {label: 'Pensioen', path: 'M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9'},
  bus: {label: 'Vervoer', path: 'M6 4h12a2 2 0 012 2v11H4V6a2 2 0 012-2M4 11h16M7 17v3M17 17v3M7.500 14h.01M16.500 14h.01'},
  bike: {label: 'Fiets', path: 'M6 20a3.500 3.500 0 100-7 3.500 3.500 0 000 7M18 20a3.500 3.500 0 100-7 3.500 3.500 0 000 7M6 16.500 9.500 9H15l3 7.500M9.500 9l3 7.500L15 9M8 6h3M15 9V6h2'},
  book: {label: 'Boeken', path: 'M12 6c-2-2-5-2-8-1v13c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1zM12 6v13'},
  bank: {label: 'Bank', path: 'M3 9l9-5 9 5zM5 10v8M10 10v8M14 10v8M19 10v8M3 20h18'},
  card: {label: 'Bankkaart', path: 'M4 6h16a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V7a1 1 0 011-1M3 10h18M7 15h4'},
  star: {label: 'Droom', path: 'M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2-5.6-3.1-5.6 3.1 1.2-6.2L3 9.5l6.3-.8z'},
  drop: {label: 'Water', path: 'M12 3c3 4.5 6 7.5 6 11.5a6 6 0 01-12 0C6 10.5 9 7.5 12 3z'},
  flame: {label: 'Verwarming', path: 'M12 21a6 6 0 006-6c0-5-6-7-5-12-4 2-6 6-5 9-1.5-.5-2-2-2-2-1 5 0 11 6 11z'},
  tree: {label: 'Tuin', path: 'M12 3l6 8h-3l4 6H5l4-6H6zM12 17v4'},
  key: {label: 'Sleutel', path: 'M8 19a4 4 0 100-8 4 4 0 000 8M11 12l9-9M16 7l3 3M14 9l2 2'},
  bed: {label: 'Slapen', path: 'M3 18V6M3 14h18v4M21 14v-2a3 3 0 00-3-3h-7v5M7 12a1.5 1.5 0 100-3 1.5 1.5 0 000 3'},
  plane: {label: 'Vliegtuig', path: 'M10.5 9V4.5a1.5 1.5 0 013 0V9l8 5v2l-8-2.5V18l2.5 2v1.5l-4-1-4 1V20l2.5-2v-4.5L2.5 16v-2z'},
  train: {label: 'Trein', path: 'M7 3h10a2 2 0 012 2v10a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2M5 10h14M8.5 13.5h.01M15.5 13.5h.01M8 17l-2 4M16 17l2 4'},
  fuel: {label: 'Brandstof', path: 'M4 21V5a2 2 0 012-2h6a2 2 0 012 2v16M3 21h12M4 10h10M14 13h2a2 2 0 012 2v2a1.5 1.5 0 003 0V9l-3-3'},
  globe: {label: 'Reizen', path: 'M12 21a9 9 0 100-18 9 9 0 000 18M3 12h18M12 3c3 2.5 3 15.5 0 18M12 3c-3 2.5-3 15.5 0 18'},
  music: {label: 'Muziek', path: 'M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0M20 16a3 3 0 11-6 0 3 3 0 016 0'},
  camera: {label: 'Camera', path: 'M4 8h3l2-3h6l2 3h3a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1M12 17a3.5 3.5 0 100-7 3.5 3.5 0 000 7'},
  game: {label: 'Gamen', path: 'M7 7h10a5 5 0 015 5v2a3 3 0 01-5.5 1.7L15 14H9l-1.5 1.7A3 3 0 012 14v-2a5 5 0 015-5M7 9.5v3M5.5 11h3M16 10h.01M18 12h.01'},
  coffee: {label: 'Koffie', path: 'M5 9h12v6a5 5 0 01-5 5h-2a5 5 0 01-5-5zM17 11h1.5a2.5 2.5 0 010 5H17M8 3v3M11 3v3M14 3v3'},
  drink: {label: 'Drankje', path: 'M5 4h14l-7 8zM12 12v8M8 20h8'},
  cake: {label: 'Verjaardag', path: 'M4 20h16v-7a2 2 0 00-2-2H6a2 2 0 00-2 2zM4 15c2 2 3 2 4 0 1 2 3 2 4 0 1 2 3 2 4 0 1 2 2 2 4 0M12 11V7M12 4v.5'},
  ticket: {label: 'Tickets', path: 'M3 7h18v3a2 2 0 000 4v3H3v-3a2 2 0 000-4zM14 7v2M14 11v2M14 15v2'},
  pill: {label: 'Apotheek', path: 'M4.5 13.5l9-9a4.2 4.2 0 016 6l-9 9a4.2 4.2 0 01-6-6zM9 9l6 6'},
  glasses: {label: 'Bril', path: 'M6.5 18a3.5 3.5 0 100-7 3.5 3.5 0 000 7M17.5 18a3.5 3.5 0 100-7 3.5 3.5 0 000 7M10 14c1.3-1 2.7-1 4 0M3 14l2-8h2M21 14l-2-8h-2'},
  scissors: {label: 'Kapper', path: 'M6 9a3 3 0 100-6 3 3 0 000 6M6 21a3 3 0 100-6 3 3 0 000 6M8.2 8 20 20M8.2 16 20 4'},
};
const ICON_GROUPS = {
  'Geld en sparen': ['coin', 'wallet', 'plant', 'shield', 'lifebuoy', 'chart', 'receipt', 'hourglass', 'bank', 'card', 'star'],
  'Wonen': ['home', 'bolt', 'wifi', 'phone', 'sofa', 'tool', 'cart', 'drop', 'flame', 'tree', 'key', 'bed'],
  'Vervoer': ['car', 'bus', 'bike', 'plane', 'train', 'fuel', 'globe'],
  'Vrije tijd': ['smile', 'suitcase', 'food', 'sport', 'tv', 'book', 'gift', 'music', 'camera', 'game', 'coffee', 'drink', 'cake', 'ticket'],
  'Gezin en gezondheid': ['heart', 'baby', 'paw', 'study', 'shirt', 'pill', 'glasses', 'scissors'],
};
// De groepen voor de kiezer.
export const iconGroups = () => Object.entries(ICON_GROUPS).map(([title, keys]) => ({title, keys}));

const ICON_BY_ID = {essentials: 'home', growth: 'plant', stability: 'shield', fun: 'smile'};
const SUGGESTED = {Vakantie: 'suitcase', Noodfonds: 'lifebuoy', Cadeaus: 'gift', Auto: 'car', Boodschappen: 'cart',
  Gezondheid: 'heart', Studie: 'study', Telefoon: 'phone', Huisdier: 'paw', Huur: 'home', Spaargeld: 'wallet', Uitgaan: 'smile',
  Kleding: 'shirt', 'Uit eten': 'food', Sport: 'sport', Abonnementen: 'tv', Internet: 'wifi', Energie: 'bolt',
  Verzekering: 'shield', Belastingen: 'receipt', Beleggen: 'chart', Verbouwing: 'tool', Meubels: 'sofa', Kinderen: 'baby',
  Pensioen: 'hourglass', 'Goede doelen': 'heart', Feestjes: 'gift', Vervoer: 'bus', Fiets: 'bike', Boeken: 'book'};
export const SUGGESTIONS = Object.keys(SUGGESTED);
const ICON_BY_NAME = Object.fromEntries(Object.entries(SUGGESTED).map(([name, key]) => [name.toLowerCase(), key]));
export const isIcon = key => Object.hasOwn(ICONS, key);
export const potIcon = ({id, name = '', icon}) =>
  isIcon(icon) ? icon : ICON_BY_ID[id] ?? ICON_BY_NAME[name.trim().toLowerCase()] ?? 'coin';
// Alleen een geldig, zelf gekozen icoon wordt bewaard.
export const storedPot = ({id, name, percent, icon, goal}) => ({id, name, percent, ...(isIcon(icon) && {icon}),
  ...(Number.isSafeInteger(goal) && goal > 0 && {goal})});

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
    const name = current.get(id)?.name ?? settings.oldNames[id] ?? 'Verwijderd potje';
    return {id, name, icon: potIcon(current.get(id) ?? {id, name}), percent, cents: pots[id] ?? 0};
  });
}

export const spentIn = (expenses, prefix) => entriesIn(expenses, prefix).reduce((sum, x) => sum + x.cents, 0);

// De kaartjes: wat elk potje in de maand kreeg en uitgaf, en wat er op het einde van die maand in zit.
export function cardRows(entries, expenses, settings, month) {
  const past = list => list.filter(item => item.date.slice(0, 7) <= month);
  const got = totals(past(entries)).pots;
  const out = {};
  for (const x of past(expenses)) out[x.pot] = (out[x.pot] ?? 0) + x.cents;
  const spentNow = {};
  for (const x of entriesIn(expenses, month)) spentNow[x.pot] = (spentNow[x.pot] ?? 0) + x.cents;
  const balance = id => (got[id] ?? 0) - (out[id] ?? 0);
  const rows = potRows(entriesIn(entries, month), settings);
  const shown = new Set(rows.map(r => r.id));
  // Verwijderde potjes blijven staan zolang er nog iets in zit of eruit ging.
  for (const id of new Set([...Object.keys(got), ...Object.keys(out)])) {
    if (shown.has(id) || (!balance(id) && !spentNow[id])) continue;
    const name = settings.oldNames[id] ?? 'Verwijderd potje';
    rows.push({id, name, icon: potIcon({id, name}), percent: null, cents: 0});
  }
  return rows.map(({cents, ...row}) => ({...row, received: cents, spent: spentNow[row.id] ?? 0, balance: balance(row.id)}));
}

// Hoeveel er nog nodig is, en na hoeveel maanden dat er is als het potje krijgt wat het gemiddeld kreeg.
export function goalInfo(entries, potId, balance, goal, month) {
  const left = Math.max(0, goal - balance);
  if (!left) return {left: 0, months: 0};
  const recent = [...new Set(entries.map(e => e.date.slice(0, 7)))].filter(m => m <= month).sort().slice(-3);
  const average = recent.length ? recent.reduce((sum, m) => sum + (totals(entriesIn(entries, m)).pots[potId] ?? 0), 0) / recent.length : 0;
  return {left, months: average > 0 ? Math.ceil(left / average) : null};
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

// Drie namen die nog niet als potje bestaan, in de meegegeven volgorde.
export function suggestions(pots, order = SUGGESTIONS) {
  const used = new Set(pots.map(p => p.name.trim().toLowerCase()));
  return order.filter(name => !used.has(name.toLowerCase())).slice(0, 3);
}
// Een nieuwe willekeurige volgorde; wat nu getoond wordt komt achteraan.
export function nextOrder(shown, random = Math.random) {
  const names = SUGGESTIONS.filter(name => !shown.includes(name));
  for (let i = names.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [names[i], names[j]] = [names[j], names[i]];
  }
  return [...names, ...shown];
}

export const isColor = s => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s);
// Voor het kleurvenster: tint (0-360), felheid en helderheid (0-1) naar hex en terug.
export function hsvToHex(h, s, v) {
  const part = n => {
    const k = (n + h / 60) % 6;
    return Math.round(255 * v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0');
  };
  return `#${part(5)}${part(3)}${part(1)}`;
}
export function hexToHsv(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), diff = max - Math.min(r, g, b);
  const h = !diff ? 0 : max === r ? (g - b) / diff : max === g ? (b - r) / diff + 2 : (r - g) / diff + 4;
  return {h: (h * 60 + 360) % 360, s: max ? diff / max : 0, v: max};
}
// Een eigen kleur aanpassen: op dezelfde plaats, of weg als de nieuwe er al is.
export function replaceColor(list, old, color, fixed) {
  if (!isColor(color) || color.toLowerCase() === old) return list;
  const next = color.toLowerCase();
  return fixed.includes(next) || list.includes(next) ? list.filter(c => c !== old) : list.map(c => c === old ? next : c);
}
// De zelf toegevoegde kleuren: zonder dubbels of vaste kleuren, en hoogstens twaalf.
export function addColor(list, color, fixed) {
  if (!isColor(color)) return list;
  const next = color.toLowerCase();
  return fixed.includes(next) || list.includes(next) ? list : [...list, next].slice(-12);
}

// Zwart of wit, wat het meeste contrast geeft op deze kleur (relatieve helderheid volgens WCAG).
export function textOn(color) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(color.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#0b0b0b' : '#ffffff';
}

// Kopie van de lijst waarin één item een plaats omhoog (-1) of omlaag (1) is geschoven.
export function moved(list, index, delta) {
  const copy = [...list];
  const target = index + delta;
  if (target >= 0 && target < copy.length) [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}

// Plaats van een gesleepte rij: het aantal andere rijen waarvan het midden boven de vinger ligt.
export const dropIndex = (middles, y) => middles.filter(middle => middle < y).length;

export const matchesSearch = (name, query) => name.toLowerCase().includes(query.trim().toLowerCase());

export function yearOverview(entries, year, expenses = []) {
  return Array.from({length: 12}, (_, i) => {
    const month = `${year}-${pad(i + 1)}`;
    return {month, income: totals(entriesIn(entries, month)).income, spent: spentIn(expenses, month)};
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
  return {pots: pots.map(p => storedPot({...p, name: p.name.trim()})), oldNames: names};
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

// De grootste inkomst van de vorige maand, klaar om in een nog lege maand te zetten.
export function repeatable(entries, month, today) {
  if (month > today.slice(0, 7) || entriesIn(entries, month).length) return null;
  const [last] = entriesIn(entries, shiftMonth(month, -1)).sort((a, b) => b.cents - a.cents);
  if (!last) return null;
  const [year, m] = month.split('-').map(Number);
  const day = Math.min(Number(last.date.slice(8)), new Date(Date.UTC(year, m, 0)).getUTCDate());
  const date = month === today.slice(0, 7) ? today : `${month}-${pad(day)}`;
  return {cents: last.cents, description: last.description, date};
}

// De dagen van een maand, met het aantal lege vakjes ervoor (de week begint op maandag).
export function calendarDays(month) {
  const [year, m] = month.split('-').map(Number);
  const blank = (new Date(Date.UTC(year, m - 1, 1)).getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(year, m, 0)).getUTCDate();
  return {blank, days: Array.from({length: count}, (_, i) => `${month}-${pad(i + 1)}`)};
}

// Lettertypeparen: letters en cijfers die bij elkaar passen. De gewichten zijn die welke Google Fonts heeft.
export const FONTS = [
  {id: 'standaard', name: 'Standaard', text: 'Instrument Sans', digits: 'Quicksand'},
  {id: 'strak', name: 'Strak', text: 'Figtree', digits: 'Outfit'},
  {id: 'elegant', name: 'Elegant', text: 'DM Sans', digits: 'DM Serif Display', digitWeights: '400'},
  {id: 'stevig', name: 'Stevig', text: 'Work Sans', digits: 'Oswald', digitWeights: '500;600'},
  {id: 'zakelijk', name: 'Zakelijk', text: 'IBM Plex Sans', digits: 'IBM Plex Mono'},
  {id: 'handschrift', name: 'Handschrift', text: 'Patrick Hand', textWeights: '400', digits: 'Kalam', digitWeights: '400;700'},
  {id: 'krant', name: 'Krant', text: 'Source Serif 4', textWeights: '400;600;700', digits: 'Bodoni Moda'},
  {id: 'bankbiljet', name: 'Bankbiljet', text: 'EB Garamond', textWeights: '400;600;700', digits: 'Cinzel'},
];
export const fontById = id => FONTS.find(f => f.id === id) ?? FONTS[0];
export const fontStack = ({text, digits}) => `"${digits}", "${text}", system-ui, sans-serif`;
export function fontLinks({text, digits, textWeights = '400;500;600;700', digitWeights = '500;600;700'}) {
  const url = (family, weights, extra = '') =>
    `https://fonts.googleapis.com/css2?family=${family.replaceAll(' ', '+')}:wght@${weights}${extra}&display=swap`;
  return [url(text, textWeights), url(digits, digitWeights, `&text=${encodeURIComponent('0123456789€.,%/+−-')}`)];
}

const euro = new Intl.NumberFormat('nl-BE', {style: 'currency', currency: 'EUR'});
export const formatEuro = cents => euro.format(cents / 100);
