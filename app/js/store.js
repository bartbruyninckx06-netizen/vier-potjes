import {isValidDate} from './calc.js';

const APP = 'vier-potjes';

function toEntry(id, data) {
  const valid = typeof id === 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(id)
    && Number.isSafeInteger(data?.cents) && data.cents > 0
    && isValidDate(data.date) && typeof data.description === 'string';
  return valid ? {id, cents: data.cents, date: data.date, description: data.description} : null;
}

export function toBackup(entries) {
  return JSON.stringify({app: APP, version: 1, entries}, null, 2);
}

export function fromBackup(text) {
  let backup;
  try { backup = JSON.parse(text); } catch { return null; }
  if (backup?.app !== APP || backup.version !== 1 || !Array.isArray(backup.entries)) return null;
  const entries = backup.entries.map(e => toEntry(e?.id, e));
  if (entries.includes(null) || new Set(entries.map(e => e.id)).size !== entries.length) return null;
  return entries;
}

export async function connect(claude) {
  const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
  const userId = await user?.id();
  if (!db || !userId) return null;
  const collection = db.collection(`data/users/${userId}`);
  return {
    watch(onChange, onError) {
      return collection.onSnapshot(snap => {
        const entries = snap.docs.map(doc => toEntry(doc.id, doc.data()));
        const valid = entries.filter(Boolean);
        onChange({entries: valid, ready: snap.metadata.fromCache === false, skipped: entries.length - valid.length});
      }, error => onError(error.code));
    },
    put: ({id, cents, date, description}) => collection.doc(id).set({cents, date, description}),
    remove: id => collection.doc(id).delete(),
  };
}
