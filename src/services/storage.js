
const STORAGE_KEYS = {
  expenses: 'expense-tracker:v1',
  budget: 'expense-tracker:budget',
  categories: 'expense-tracker:categories',
  lastBackup: 'expense-tracker:last-backup',
  theme: 'expense-tracker:theme',
  font: 'expense-tracker:font'
};

// Read JSON data safely
export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

// Write JSON data safely
export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}

// Read a stored string
export function readValue(key, fallback = null) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch (error) {
    return fallback;
  }
}

// Write a stored string
export function writeValue(key, value) {
  try {
    localStorage.setItem(key, String(value));
    return true;
  } catch (error) {
    return false;
  }
}

// Remove a stored value
export function removeValue(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    return false;
  }
}

export { STORAGE_KEYS };
