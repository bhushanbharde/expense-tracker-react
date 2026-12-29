import {
  cleanCategoryIcon,
  getCategoryIcon
} from '../../services/categoryService';
import { CATEGORY_ICON_COMPONENTS } from './categoryIconRegistry';

const ONEPIECE_CATEGORY_ICONS = {
  utensils: 'food.png',
  coffee: 'food.png',
  'shopping-bag': 'shopping.png',
  shirt: 'shopping.png',
  gift: 'treasure.png',
  car: 'transport.png',
  bus: 'transport.png',
  train: 'transport.png',
  plane: 'transport.png',
  house: 'home.png',
  receipt: 'bills.png',
  lightbulb: 'bills.png',
  wifi: 'bills.png',
  smartphone: 'technology.png',
  'heart-pulse': 'health.png',
  dumbbell: 'health.png',
  'graduation-cap': 'education.png',
  'book-open': 'education.png',
  music: 'entertainment.png',
  'gamepad-2': 'entertainment.png',
  briefcase: 'work.png',
  'paw-print': 'pets.png',
  baby: 'family.png',
  wallet: 'money.png',
  tag: 'other.png',
  ellipsis: 'other.png',
};

export default function CategoryIcon({
  category,
  customCategories = [],
  size = 20,
  ...props
}) {
  let iconName = 'tag';

  if (typeof category === 'object' && category?.icon) {
    iconName = category.icon;
  } else if (typeof category === 'string') {
    iconName = getCategoryIcon(category, customCategories);
  }

  const cleanIconName = cleanCategoryIcon(iconName);

  const Icon = CATEGORY_ICON_COMPONENTS[cleanIconName];

  const onepieceIcon = ONEPIECE_CATEGORY_ICONS[cleanIconName];

  if (!Icon) {
    return null;
  }

  return (
    <span className="category-icon-wrapper">
      <Icon
        className="category-lucide-icon"
        size={size}
        {...props}
      />

      {onepieceIcon && (
        <img
          src={`/images/theme-icons/categories/${onepieceIcon}`}
          alt=""
          className="category-png-icon"
          width={size}
          height={size}
        />
      )}
    </span>
  );
}
