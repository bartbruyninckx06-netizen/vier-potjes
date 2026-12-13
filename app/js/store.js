import {isValidDate, potsError, translateNames, DEFAULT_SETTINGS, DEFAULT_PARTS} from './calc.js';

const APP = 'vier-potjes';
const SETTINGS_ID = 'instellingen';
const isId = id => typeof id === 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(id);

// Inkomsten van vóór de aanpasbare potjes hebben geen parts: die kregen de startverdeling.
function toParts(parts = DEFAULT_PARTS) {
  const valid = Array.isArray(parts) && parts.length >= 1 && parts.length <= 10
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

function toSettings(data) {
  const pots = data?.pots;
  const valid = Array.isArray(pots)
    && pots.every(p => isId(p?.id) && typeof p.name === 'string')
    && new Set(pots.map(p => p.id)).size === pots.length
    && potsError(pots) === null
    && typeof data.oldNames === 'object' && data.oldNames !== null
    && Object.values(data.oldNames).every(n => typeof n === 'string');
  return valid
    ? translateNames({pots: pots.map(({id, name, percent}) => ({id, name, percent})), oldNames: {...data.oldNames}})
    : null;
}

export function toBackup(entries, settings = DEFAULT_SETTINGS) {
  return JSON.stringify({app: APP, version: 2, settings, entries}, null, 2);
}

export function fromBackup(text) {
  let backup;
  try { backup = JSON.parse(text); } catch { return null; }
  if (backup?.app !== APP || ![1, 2].includes(backup.version) || !Array.isArray(backup.entries)) return null;
  const settings = backup.version === 2 ? toSettings(backup.settings) : null;
  if (backup.version === 2 && !settings) return null;
  const entries = backup.entries.map(e => toEntry(e?.id, e));
  if (entries.includes(null) || new Set(entries.map(e => e.id)).size !== entries.length) return null;
  return {entries, settings};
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
        const entries = snap.docs.filter(doc => doc !== saved).map(doc => toEntry(doc.id, doc.data()));
        const valid = entries.filter(Boolean);
        onChange({
          entries: valid,
          settings: settings ?? DEFAULT_SETTINGS,
          settingsBroken: !settings,
          ready: snap.metadata.fromCache === false,
          skipped: entries.length - valid.length,
        });
      }, error => onError(error.code));
    },
    put: ({id, cents, date, description, parts = DEFAULT_PARTS}) => collection.doc(id).set({cents, date, description, parts}),
    putSettings: ({pots, oldNames}) => collection.doc(SETTINGS_ID).set({pots, oldNames}),
    remove: id => collection.doc(id).delete(),
  };
}
