import {isValidDate, potsError, MAX_POTS, translateNames, storedPot, DEFAULT_SETTINGS, DEFAULT_PARTS} from './calc.js';

const APP = 'vier-potjes';
const SETTINGS_ID = 'instellingen';
const isId = id => typeof id === 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(id);

// Inkomsten van vóór de aanpasbare potjes hebben geen parts: die kregen de startverdeling.
function toParts(parts = DEFAULT_PARTS) {
  const valid = Array.isArray(parts) && parts.length >= 1 && parts.length <= MAX_POTS
    && parts.every(p => isId(p?.id) && Number.isInteger(p.percent) && p.percent >= 1)
    && new Set(parts.map(p => p.id)).size === parts.length
    && parts.reduce((a, p) => a + p.percent, 0) === 100;
  return valid ? parts.map(({id, percent}) => ({id, percent})) : null;
}

function toEntry(id, data) {
  const parts = toParts(data?.parts);
  const valid = isId(id) && id !== SETTINGS_ID && parts
    && Number.isSafeInteger(data?.cents) && data.cents > 0
    && isValidDate(data.date) && typeof data.description === 'string';
  return valid ? {id, cents: data.cents, date: data.date, description: data.description, parts} : null;
}

// Een uitgave is een eigen document met type 'expense' en het potje waar het uit komt.
function toExpense(id, data) {
  const valid = data?.type === 'expense' && isId(id) && id !== SETTINGS_ID && isId(data.pot)
    && Number.isSafeInteger(data.cents) && data.cents > 0
    && isValidDate(data.date) && typeof data.description === 'string';
  return valid ? {id, cents: data.cents, date: data.date, description: data.description, pot: data.pot} : null;
}

function toSettings(data) {
  const pots = data?.pots;
  const valid = Array.isArray(pots)
    && pots.every(p => isId(p?.id) && typeof p.name === 'string')
    && new Set(pots.map(p => p.id)).size === pots.length
    && potsError(pots) === null
    && typeof data.oldNames === 'object' && data.oldNames !== null
    && Object.values(data.oldNames).every(n => typeof n === 'string');
  return valid
    ? translateNames({pots: pots.map(storedPot), oldNames: {...data.oldNames}})
    : null;
}

export function toBackup(entries, settings = DEFAULT_SETTINGS, expenses = []) {
  return JSON.stringify({app: APP, version: 3, settings, entries, expenses}, null, 2);
}

export function fromBackup(text) {
  let backup;
  try { backup = JSON.parse(text); } catch { return null; }
  if (backup?.app !== APP || ![1, 2, 3].includes(backup.version) || !Array.isArray(backup.entries)) return null;
  const settings = backup.version >= 2 ? toSettings(backup.settings) : null;
  if (backup.version >= 2 && !settings) return null;
  if (backup.version === 3 && !Array.isArray(backup.expenses)) return null;
  const entries = backup.entries.map(e => toEntry(e?.id, e));
  const expenses = (backup.version === 3 ? backup.expenses : []).map(x => toExpense(x?.id, {...x, type: 'expense'}));
  const all = [...entries, ...expenses];
  if (all.includes(null) || new Set(all.map(e => e.id)).size !== all.length) return null;
  return {entries, expenses, settings};
}

export async function connect(claude) {
  const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
  const userId = await user?.id();
  if (!db || !userId) return null;
  const collection = db.collection(`data/users/${userId}`);
  return {
    watch(onChange, onError) {
      return collection.onSnapshot(snap => {
        const saved = snap.docs.find(doc => doc.id === SETTINGS_ID);
        const settings = saved ? toSettings(saved.data()) : DEFAULT_SETTINGS;
        const docs = snap.docs.filter(doc => doc !== saved).map(doc => ({id: doc.id, data: doc.data()}));
        const isExpense = doc => doc.data?.type === 'expense';
        const entries = docs.filter(d => !isExpense(d)).map(d => toEntry(d.id, d.data)).filter(Boolean);
        const expenses = docs.filter(isExpense).map(d => toExpense(d.id, d.data)).filter(Boolean);
        onChange({
          entries,
          expenses,
          settings: settings ?? DEFAULT_SETTINGS,
          settingsBroken: !settings,
          ready: snap.metadata.fromCache === false,
          skipped: docs.length - entries.length - expenses.length,
        });
      }, error => onError(error.code));
    },
    put: ({id, cents, date, description, parts = DEFAULT_PARTS}) => collection.doc(id).set({cents, date, description, parts}),
    putExpense: ({id, cents, date, description, pot}) => collection.doc(id).set({type: 'expense', cents, date, description, pot}),
    putSettings: ({pots, oldNames}) => collection.doc(SETTINGS_ID).set({pots, oldNames}),
    remove: id => collection.doc(id).delete(),
  };
}
