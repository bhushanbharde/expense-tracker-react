import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Pencil, Plus, Tags, Trash2, X } from 'lucide-react';

import CategoryBadge from './CategoryBadge';
import { CATEGORY_ICON_COMPONENTS } from './categoryIconRegistry';
import {
  BUILT_IN,
  OTHER,
  COLORS,
  CATEGORY_COLOR_STYLES,
  CATEGORY_ICONS,
  MAX_CUSTOM,
  MAX_NAME,
  cleanCategoryName,
  addCustomCategory,
  updateCustomCategory,
  removeCustomCategory
} from '../services/categoryService';
import { getCategoryColors } from '../utils/categoryUtils';

import './CategoryManagementSection.css';

export default function CategoryManagementSection({
  categories = [],
  expenses = [],
  setCategories,
  setExpenses
}) {
  const customCategories = categories || [];
  const builtInCategories = [...BUILT_IN, OTHER];

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryName, setCategoryName] = useState('');
  const [categoryColor, setCategoryColor] = useState('violet');
  const [categoryIcon, setCategoryIcon] = useState('tag');
  const [categoryError, setCategoryError] = useState('');
  const [deleteCategory, setDeleteCategory] = useState(null);

  function openAddCategory() {
    setEditingCategory(null);
    setCategoryName('');
    setCategoryColor('violet');
    setCategoryIcon('tag');
    setCategoryError('');
    setCategoryModalOpen(true);
  }

  function openEditCategory(category) {
    setEditingCategory(category);
    setCategoryName(category.name);
    setCategoryColor(category.color || 'gray');
    setCategoryIcon(category.icon || 'tag');
    setCategoryError('');
    setCategoryModalOpen(true);
  }

  function handleCategorySave(event) {
    event.preventDefault();

    const cleanedName = cleanCategoryName(categoryName);
    const result = editingCategory
      ? updateCustomCategory(
        customCategories,
        editingCategory.name,
        categoryName,
        categoryColor,
        categoryIcon
      )
      : addCustomCategory(
        customCategories,
        categoryName,
        categoryColor,
        categoryIcon
      );

    if (!result.success) {
      setCategoryError(result.message);
      return;
    }

    if (editingCategory && editingCategory.name !== cleanedName) {
      const updatedCategory = result.categories.find(
        (item) => item.name.toLowerCase() === cleanedName.toLowerCase()
      );

      if (updatedCategory) {
        setExpenses(
          expenses.map((expense) =>
            expense.category === editingCategory.name
              ? { ...expense, category: updatedCategory.name }
              : expense
          )
        );
      }
    }

    setCategories(result.categories);
    setCategoryModalOpen(false);
    setEditingCategory(null);
    setCategoryError('');
  }

  function handleCategoryDelete() {
    if (!deleteCategory) return;

    const result = removeCustomCategory(
      customCategories,
      deleteCategory.name
    );

    if (result.success) {
      setExpenses(
        expenses.map((expense) =>
          expense.category === deleteCategory.name
            ? { ...expense, category: OTHER.name }
            : expense
        )
      );
      setCategories(result.categories);
    }

    setDeleteCategory(null);
  }

  return (
    <>
      <section className="profile-section category-management-section">
        <div className="profile-section-heading">
          <p>Manage your built-in and custom expense categories.</p>
        </div>

        <div className="category-management-card">
          <div className="category-management-heading">
            <div>
              <h3>Custom Categories</h3>
              <p>Create and manage your own categories.</p>
            </div>
            <span className="category-count">
              {customCategories.length}/{MAX_CUSTOM}
            </span>
          </div>

          {customCategories.length > 0 ? (
            <div className="category-list">
              {customCategories.map((category) => (
                <div className="category-list-item" key={category.name}>
                  <CategoryBadge
                    category={category}
                    customCategories={customCategories}
                    colorStyle={getCategoryColors(category, customCategories)}
                    size={19}
                    variant="profile"
                  />

                  <div className="category-item-info">
                    <strong>{category.name}</strong>
                    <small>Custom category</small>
                  </div>

                  <div className="category-item-actions">
                    <button
                      type="button"
                      className="category-action-button"
                      onClick={() => openEditCategory(category)}
                      aria-label={`Edit ${category.name}`}
                      title="Edit category"
                    >
                      <Pencil size={17} />
                    </button>
                    <button
                      type="button"
                      className="category-action-button category-delete-button"
                      onClick={() => setDeleteCategory(category)}
                      aria-label={`Delete ${category.name}`}
                      title="Delete category"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="category-empty-state">
              <Tags size={28} />
              <strong>No custom categories yet</strong>
              <p>Add your first custom category to get started.</p>
            </div>
          )}

          <button
            type="button"
            className="category-add-button"
            onClick={openAddCategory}
            disabled={customCategories.length >= MAX_CUSTOM}
          >
            <Plus size={18} />
            Add Custom Category
          </button>

          {customCategories.length >= MAX_CUSTOM && (
            <p className="category-limit-note">
              You have reached the maximum of {MAX_CUSTOM} custom categories.
            </p>
          )}
        </div>

        <div className="category-management-card">
          <div className="category-management-heading">
            <div>
              <h3>Built-in Categories</h3>
              <p>Default categories provided by the app.</p>
            </div>
            <span className="category-count">{builtInCategories.length}</span>
          </div>

          <div className="category-list">
            {builtInCategories.map((category) => (
              <div className="category-list-item" key={category.name}>
                <CategoryBadge
                  category={category.name}
                  customCategories={customCategories}
                  colorStyle={getCategoryColors(category.name, customCategories)}
                  size={19}
                  variant="profile"
                />
                <div className="category-item-info">
                  <strong>{category.name}</strong>
                  <small>Built-in category</small>
                </div>
                <span className="category-protected-label">Default</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {categoryModalOpen && createPortal(
        <div className="profile-modal-overlay">
          <form
            className="profile-budget-modal category-modal"
            onSubmit={handleCategorySave}
          >
            <div className="profile-modal-heading">
              <div>
                <h3>{editingCategory ? 'Edit Category' : 'Add Category'}</h3>
                <p>Choose a name, color and icon for your category.</p>
              </div>
              <button
                type="button"
                className="profile-modal-close"
                onClick={() => setCategoryModalOpen(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <label htmlFor="category-name">Category Name</label>
            <input
              id="category-name"
              type="text"
              maxLength={MAX_NAME}
              value={categoryName}
              onChange={(event) => {
                setCategoryName(event.target.value);
                setCategoryError('');
              }}
              placeholder="e.g. Entertainment"
              autoFocus
            />
            <span className="category-character-count">
              {categoryName.length}/{MAX_NAME} characters
            </span>

            <label>Choose Color</label>
            <div className="category-color-picker">
              {COLORS.map((color) => {
                const colorStyle = CATEGORY_COLOR_STYLES[color] ||
                  CATEGORY_COLOR_STYLES.gray;

                return (
                  <button
                    key={color}
                    type="button"
                    className={`category-color-option ${categoryColor === color ? 'selected' : ''}`}
                    style={{ '--picker-color': colorStyle.color }}
                    onClick={() => setCategoryColor(color)}
                    aria-label={`Choose ${color} color`}
                    aria-pressed={categoryColor === color}
                    title={color}
                  />
                );
              })}
            </div>

            <label>Choose Icon</label>
            <div className="category-icon-picker">
              {CATEGORY_ICONS.map((iconName) => {
                const Icon = CATEGORY_ICON_COMPONENTS[iconName] ||
                  CATEGORY_ICON_COMPONENTS.tag;

                return (
                  <button
                    key={iconName}
                    type="button"
                    className={`category-icon-option ${categoryIcon === iconName ? 'selected' : ''}`}
                    onClick={() => setCategoryIcon(iconName)}
                    aria-label={`${iconName} icon`}
                    aria-pressed={categoryIcon === iconName}
                    title={iconName}
                  >
                    <Icon size={20} />
                  </button>
                );
              })}
            </div>

            {categoryError && (
              <p className="profile-error" role="alert">{categoryError}</p>
            )}

            <div className="profile-modal-actions">
              <button
                type="button"
                className="profile-modal-cancel"
                onClick={() => setCategoryModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="profile-modal-save">
                {editingCategory ? 'Save Changes' : 'Add Category'}
              </button>
            </div>
          </form>
        </div>,
        document.body
      )}

      {deleteCategory && createPortal(
        <div className="profile-modal-overlay">
          <div className="profile-budget-modal category-delete-modal">
            <h3>Delete Category?</h3>
            <p>
              Are you sure you want to delete{' '}
              <strong>{deleteCategory.name}</strong>?
            </p>
            <p className="category-delete-note">
              Existing expenses in this category will be moved to Other.
            </p>
            <div className="profile-modal-actions">
              <button
                type="button"
                className="profile-modal-cancel"
                onClick={() => setDeleteCategory(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="category-confirm-delete"
                onClick={handleCategoryDelete}
              >
                Delete Category
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
