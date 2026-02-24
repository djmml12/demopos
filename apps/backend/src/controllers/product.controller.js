import {
  createProductService,
  getProductsService,
  updateProductService,
  deactivateProductService,
  activateProductService
} from '../services/product.service.js';

/* =========================
   CREATE PRODUCT
========================= */
export const createProduct = async (req, res) => {
  try {
    const product = await createProductService(req.body);
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

/* =========================
   GET PRODUCTS
========================= */
export const getProducts = async (req, res) => {
  try {
    const { category_id, includeInactive } = req.query;

    const products = await getProductsService(
      category_id,
      includeInactive === "true"
    );

    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener productos' });
  }
};

/* =========================
   UPDATE PRODUCT
========================= */
export const updateProduct = async (req, res) => {
  try {
    const product = await updateProductService(
      req.params.id,
      req.body
    );

    res.json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

/* =========================
   DEACTIVATE PRODUCT
========================= */
export const deactivateProduct = async (req, res) => {
  try {
    const product = await deactivateProductService(req.params.id);
    res.json(product);
  } catch (error) {
    res.status(400).json({ message: 'Error desactivando producto' });
  }
};

/* =========================
   ACTIVATE PRODUCT
========================= */
export const activateProduct = async (req, res) => {
  try {
    const product = await activateProductService(req.params.id);
    res.json(product);
  } catch (error) {
    res.status(400).json({ message: 'Error activando producto' });
  }
};

/* =========================
   STOCK NEGATIVO
========================= */
export const addStock = async (req, res) => {
  try {
    const productId = req.params.id;
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        message: "Cantidad inválida"
      });
    }

    const result = await pool.query(
      `
      UPDATE products
      SET stock = stock + $1
      WHERE id = $2
      RETURNING *
      `,
      [quantity, productId]
    );

    res.json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error agregando stock"
    });
  }
};