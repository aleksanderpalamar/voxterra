const StoredValue = Object.freeze({
  ON: 'on',
  OFF: 'off',
});

function read(storage, key) {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function write(storage, key, value) {
  try {
    storage?.setItem(key, value);
  } catch {
    return;
  }
}

export function createStoredFlag(storage, key, fallback) {
  return {
    load() {
      const value = read(storage, key);
      if (value === StoredValue.ON) return true;
      if (value === StoredValue.OFF) return false;
      return fallback;
    },
    save(enabled) {
      write(storage, key, enabled ? StoredValue.ON : StoredValue.OFF);
    },
  };
}
