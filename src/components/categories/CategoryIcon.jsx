import {
  cleanCategoryIcon,
  getCategoryIcon
} from '../../services/categoryService';
import { CATEGORY_ICON_COMPONENTS } from './categoryIconRegistry';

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

  const Icon =
    CATEGORY_ICON_COMPONENTS[cleanCategoryIcon(iconName)];

  return <Icon size={size} {...props} />;
}
