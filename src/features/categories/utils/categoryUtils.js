import { getCategoryColorStyle } from '../services/categoryService';

const CATEGORY_ALIASES = {
  'Food & Dining': 'Food',
  Healthcare: 'Health'
};

export function getCategoryColors(category, customCategories = []) {
  const categoryName = typeof category === 'string' ? category : category?.name;
  const normalizedName = CATEGORY_ALIASES[categoryName] || categoryName;

  return getCategoryColorStyle(normalizedName, customCategories);
}
