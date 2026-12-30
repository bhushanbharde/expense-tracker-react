
const STORAGE_KEYS = {
  expenses: 'expense-tracker:v1',
  budget: 'expense-tracker:budget',
  categories: 'expense-tracker:categories',
  accounts: 'expense-tracker:accounts',
  transfers: 'expense-tracker:transfers',
  lastBackup: 'expense-tracker:last-backup',
  theme: 'expense-tracker:theme',
  font: 'expense-tracker:font'
};

// Read JSON data safely
export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

// Write JSON data safely
export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// Read a stored string
export function readValue(key, fallback = null) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

// Write a stored string
export function writeValue(key, value) {
  try {
    localStorage.setItem(key, String(value));
    return true;
  } catch {
    return false;
  }
}

// Remove a stored value
export function removeValue(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export { STORAGE_KEYS };
