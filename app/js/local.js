// Zonder claude.ai (een gewone website) staan de gegevens in de browser van dit toestel.
// Dit geeft de app dezelfde drie diensten als claude.ai: database, gebruiker en downloads.
const KEY = 'vier-potjes-gegevens';

export function createLocal(storage, page = globalThis) {
  const listeners = new Set();
  // Elke keer opnieuw lezen, zodat een tweede tabblad niets overschrijft.
  // Onleesbare gegevens geven een fout: liever niets doen dan ze leegmaken.
  const read = () => new Map(JSON.parse(storage.getItem(KEY) ?? '[]'));
  const notify = () => listeners.forEach(deliver => deliver());
  const change = edit => {
    const docs = read();
    edit(docs);
    storage.setItem(KEY, JSON.stringify([...docs]));
    notify();
  };
  page.addEventListener?.('storage', event => { if (event.key === KEY) notify(); });

  const db = {
    collection: path => ({
      onSnapshot(next, fail) {
        const deliver = () => queueMicrotask(() => {
          if (!listeners.has(deliver)) return;
          let docs;
          try {
            docs = [...read()].filter(([p]) => p.slice(0, p.lastIndexOf('/')) === path);
          } catch (error) {
            return fail(error);
          }
          next({metadata: {fromCache: false}, docs: docs.map(([p, data]) => ({id: p.slice(path.length + 1), data: () => data}))});
        });
        listeners.add(deliver);
        deliver();
        return () => listeners.delete(deliver);
      },
      doc: id => ({
        async set(data) { change(docs => docs.set(`${path}/${id}`, data)); },
        async delete() { change(docs => docs.delete(`${path}/${id}`)); },
      }),
    }),
  };

  const downloads = {
    async save({filename, data}) {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([data], {type: 'application/json'}));
      link.download = filename;
      link.click();
      // Niet meteen vrijgeven: sommige telefoons beginnen pas later met downloaden.
      setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    },
  };

  const capabilities = {db, user: {id: async () => 'toestel'}, downloads};
  return {use: async name => capabilities[name] ?? null};
}
