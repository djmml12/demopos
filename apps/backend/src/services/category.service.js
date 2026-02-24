import {
  getCategories,
  createCategory,
  updateCategory,
  deactivateCategory,
  deleteCategory
} from '../models/category.model.js';

import { activateCategory } from '../models/category.model.js';

export const activateCategoryService = async (id) => {
  return await activateCategory(id);
};

export const getCategoriesService = async (includeInactive = false) => {
  return await getCategories(includeInactive);
};

export const createCategoryService = async (data) => {
  if (!data.name) {
    throw new Error('Nombre requerido');
  }

  return await createCategory(data);
};

export const updateCategoryService = async (id, data) => {
  return await updateCategory(id, data);
};

export const deactivateCategoryService = async (id) => {
  return await deactivateCategory(id);
};

export const deleteCategoryService = async (id) => {
  return await deleteCategory(id);
};