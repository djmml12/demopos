import {
  getCategoriesService,
  createCategoryService,
  updateCategoryService,
  deactivateCategoryService,
  activateCategoryService,
  deleteCategoryService
} from '../services/category.service.js';


export const getCategories = async (req, res) => {
  try {
    const includeInactive = req.query.includeInactive === 'true';

    const categories = await getCategoriesService(includeInactive);

    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Error obteniendo categorías' });
  }
};


export const createCategory = async (req, res) => {
  try {
    const category = await createCategoryService(req.body);
    res.status(201).json(category);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await updateCategoryService(id, req.body);
    res.json(category);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deactivateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await deactivateCategoryService(id);
    res.json(category);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await deleteCategoryService(id);
    res.json(category);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const activateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await activateCategoryService(id);
    res.json(category);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
