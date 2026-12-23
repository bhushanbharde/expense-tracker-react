
import {
  STORAGE_KEYS,
  readJSON,
  writeJSON,
  removeValue
} from './storage';

// ---------- Category Configuration ----------

export const BUILT_IN = [
  { name: 'Food', color: 'amber' },
  { name: 'Transport', color: 'blue' },
  { name: 'Bills', color: 'violet' },
  { name: 'Shopping', color: 'pink' },
  { name: 'Health', color: 'green' }
];

export const OTHER = {
  name: 'Other',
  color: 'gray'
};

export const COLORS = [
  'amber',
  'blue',
  'violet',
  'pink',
  'green',
  'teal',
  'orange',
  'red',
  'indigo',
  'gray'
];

// Supported Lucide icon names for custom categories
export const CATEGORY_ICONS = [
  'tag',
  'utensils',
  'shopping-bag',
  'car',
  'bus',
  'train',
  'plane',
  'house',
  'receipt',
  'lightbulb',
  'heart-pulse',
  'graduation-cap',
  'gift',
  'briefcase',
  'gamepad-2',
  'coffee',
  'paw-print',
  'baby',
  'shirt',
  'smartphone',
  'wifi',
  'dumbbell',
  'music',
  'book-open',
  'wallet',
  'ellipsis'
];

export const DEFAULT_CATEGORY_ICON = 'tag';

export const MAX_CUSTOM = 20;
export const MAX_NAME = 20;

// ---------- Category Name Validation ----------

export function cleanCategoryName(value) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NAME);
}

// ---------- Category Icon Validation ----------

export function cleanCategoryIcon(icon) {
  return CATEGORY_ICONS.includes(icon)
    ? icon
    : DEFAULT_CATEGORY_ICON;
}

// ---------- Custom Category Validation ----------

export function cleanCustomList(list, existing = []) {
  const result = [];
  const known = Array.isArray(existing) ? existing : [];

  const used = new Set(
    BUILT_IN.concat([OTHER], known).map((category) =>
      String(category.name || '').toLowerCase()
    )
  );

  used.add('all');

  (Array.isArray(list) ? list : []).forEach((raw) => {
    if (!raw || typeof raw !== 'object') {
      return;
    }

    if (known.length + result.length >= MAX_CUSTOM) {
      return;
    }

    const name = cleanCategoryName(raw.name);

    if (!name || used.has(name.toLowerCase())) {
      return;
    }

    used.add(name.toLowerCase());

    result.push({
      name,
      color: COLORS.includes(raw.color) ? raw.color : 'gray',
      icon: cleanCategoryIcon(raw.icon)
    });
  });

  return result;
}

// ---------- Load and Save Categories ----------

export function loadCustomCategories() {
  const stored = readJSON(STORAGE_KEYS.categories, []);

  return cleanCustomList(stored);
}

export function saveCustomCategories(categories) {
  if (!Array.isArray(categories)) {
    return false;
  }

  const cleaned = cleanCustomList(categories);

  if (cleaned.length) {
    return writeJSON(STORAGE_KEYS.categories, cleaned);
  }

  return removeValue(STORAGE_KEYS.categories);
}

// ---------- Category Helpers ----------

export function getAllCategories(customCategories = []) {
  const custom = cleanCustomList(customCategories);

  return BUILT_IN.concat(custom, [OTHER]);
}

export function getCategoryNames(customCategories = []) {
  return getAllCategories(customCategories).map(
    (category) => category.name
  );
}

export function getCategoryColor(name, customCategories = []) {
  const category = getAllCategories(customCategories).find(
    (item) => item.name === name
  );

  return category ? category.color : 'gray';
}

export function getCategoryIcon(name, customCategories = []) {
  const category = getAllCategories(customCategories).find(
    (item) => item.name === name
  );

  return category
    ? cleanCategoryIcon(category.icon)
    : DEFAULT_CATEGORY_ICON;
}

// ---------- Add Custom Category ----------

export function addCustomCategory(
  customCategories,
  name,
  color = 'gray',
  icon = DEFAULT_CATEGORY_ICON
) {
  const current = cleanCustomList(customCategories);
  const cleanedName = cleanCategoryName(name);

  if (!cleanedName) {
    return {
      success: false,
      message: 'Please enter a category name.',
      categories: current
    };
  }

  if (current.length >= MAX_CUSTOM) {
    return {
      success: false,
      message: `You can create a maximum of ${MAX_CUSTOM} custom categories.`,
      categories: current
    };
  }

  const exists = getAllCategories(current).some(
    (category) =>
      category.name.toLowerCase() === cleanedName.toLowerCase()
  );

  if (exists || cleanedName.toLowerCase() === 'all') {
    return {
      success: false,
      message: 'This category already exists.',
      categories: current
    };
  }

  const newCategory = {
    name: cleanedName,
    color: COLORS.includes(color) ? color : 'gray',
    icon: cleanCategoryIcon(icon)
  };

  return {
    success: true,
    message: 'Category added successfully.',
    categories: [...current, newCategory]
  };
}

// ---------- Edit Custom Category ----------

export function updateCustomCategory(
  customCategories,
  oldName,
  name,
  color = 'gray',
  icon = DEFAULT_CATEGORY_ICON
) {
  const current = cleanCustomList(customCategories);
  const cleanedName = cleanCategoryName(name);

  const index = current.findIndex(
    (category) => category.name === oldName
  );

  if (index === -1) {
    return {
      success: false,
      message: 'Custom category not found.',
      categories: current
    };
  }

  if (!cleanedName) {
    return {
      success: false,
      message: 'Please enter a category name.',
      categories: current
    };
  }

  const exists = getAllCategories(current).some(
    (category) =>
      category.name.toLowerCase() === cleanedName.toLowerCase() &&
      category.name !== oldName
  );

  if (exists || cleanedName.toLowerCase() === 'all') {
    return {
      success: false,
      message: 'This category name is already in use.',
      categories: current
    };
  }

  const updated = [...current];

  updated[index] = {
    name: cleanedName,
    color: COLORS.includes(color) ? color : 'gray',
    icon: cleanCategoryIcon(icon)
  };

  return {
    success: true,
    message: 'Category updated successfully.',
    categories: updated
  };
}

// ---------- Remove Custom Category ----------

export function removeCustomCategory(
  customCategories,
  name
) {
  const current = cleanCustomList(customCategories);

  const updated = current.filter(
    (category) => category.name !== name
  );

  return {
    success: updated.length !== current.length,
    categories: updated
  };
}
