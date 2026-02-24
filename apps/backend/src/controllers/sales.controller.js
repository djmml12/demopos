import {
  createSaleService,
  cancelSaleService
} from "../services/sales.service.js";

/* =====================================================
   CREATE SALE
===================================================== */
export const createSale = async (req, res) => {
  try {
    const { items } = req.body;

    /* ================================
       VALIDATION
    ================================= */
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "La venta debe contener al menos un producto"
      });
    }

    const sale = await createSaleService(req.user.id, items);

    return res.status(201).json({
      success: true,
      data: sale
    });

  } catch (error) {
    console.error("Error creating sale:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Error al registrar la venta"
    });
  }
};

/* =====================================================
   CANCEL SALE
===================================================== */
export const cancelSale = async (req, res) => {
  try {
    const saleId = Number(req.params.id);

    if (!saleId) {
      return res.status(400).json({
        success: false,
        message: "ID de venta inválido"
      });
    }

    const canceledSale = await cancelSaleService(
      saleId,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      data: canceledSale
    });

  } catch (error) {
    console.error("Error canceling sale:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Error al cancelar la venta"
    });
  }
};