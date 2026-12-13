// Nagemaakte window.claude voor tests en lokaal ontwikkelen. Wordt nooit gepubliceerd.
const KEY = 'fake-claude';

export function createFakeClaude(storage) {
  const docs = new Map(JSON.parse(storage?.getItem(KEY) ?? '[]'));
  const listeners = new Set();
  const changed = () => {
    storage?.setItem(KEY, JSON.stringify([...docs]));
    listeners.forEach(deliver => deliver());
  };

  const db = {
    collection: path => ({
      onSnapshot(next) {
        const deliver = () => queueMicrotask(() => {
          if (!listeners.has(deliver)) return;
          const children = [...docs].filter(([p]) => p.slice(0, p.lastIndexOf('/')) === path);
          next({
            metadata: {fromCache: false},
            docs: children.map(([p, data]) => ({id: p.slice(path.length + 1), data: () => ({...data})})),
          });
        });
        listeners.add(deliver);
        deliver();
        return () => listeners.delete(deliver);
      },
      doc: id => ({
        async set(data) { docs.set(`${path}/${id}`, {...data}); changed(); },
        async delete() { docs.delete(`${path}/${id}`); changed(); },
      }),
    }),
  };

  const capabilities = {
    db,
    user: {id: async () => 'lokaal'},
    downloads: {
      async save({filename, data}) {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([data], {type: 'application/json'}));
        link.download = filename;
        link.click();
        URL.revokeObjectURL(link.href);
      },
    },
  };

  return {use: async name => capabilities[name] ?? null, paths: () => [...docs.keys()]};
}
