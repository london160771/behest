export function collection(uniqueKeys = []) {
  const rows = [];
  const keyOf = (row, keys) => keys.map((k) => row[k]).join('\u0000');
  return {
    insert(row) {
      for (const keys of uniqueKeys) {
        if (rows.some((r) => keyOf(r, keys) === keyOf(row, keys))) return false;
      }
      rows.push(structuredClone(row));
      return true;
    },
    find: (pred) => rows.filter(pred).map((r) => structuredClone(r)),
    findOne: (pred) => {
      const row = rows.find(pred);
      return row ? structuredClone(row) : null;
    },
    update(pred, fn) {
      const row = rows.find(pred);
      if (!row) return false;
      return fn(row) !== false;
    },
    updateAll(pred, fn) {
      rows.filter(pred).forEach(fn);
    },
    remove(pred) {
      const i = rows.findIndex(pred);
      if (i >= 0) rows.splice(i, 1);
      return i >= 0;
    },
  };
}

export const newest = (field) => (a, b) => (a[field] < b[field] ? 1 : a[field] > b[field] ? -1 : 0);
