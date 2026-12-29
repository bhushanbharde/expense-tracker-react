import CategoryIcon from './CategoryIcon';
import './CategoryBadge.css';

export default function CategoryBadge({
  category,
  customCategories = [],
  colorStyle,
  size = 20,
  variant = 'standard',
  className = ''
}) {
  return (
    <span
      className={`category-icon-badge category-icon-badge--${variant} ${className}`.trim()}
      style={{
        '--category-color': colorStyle?.color,
        '--category-background': colorStyle?.background
      }}
    >
      <CategoryIcon
        category={category}
        customCategories={customCategories}
        size={size}
      />
    </span>
  );
}
