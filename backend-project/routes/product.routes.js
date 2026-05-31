import express from "express";
import pool from "../config/db.js";

const router = express.Router();

// GET /api/products  -> retrieve all products (needed for dropdowns & reports)
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM Product ORDER BY productName");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/products  -> INSERT a new product
router.post("/", async (req, res) => {
  const {
    productCode,
    productName,
    category,
    quantityInStock,
    unitPrice,
    supplierName,
    dateReceived,
  } = req.body;

  if (!productCode || !productName || !category || !supplierName || !dateReceived) {
    return res.status(400).json({ message: "All product fields are required." });
  }

  try {
    await pool.query(
      `INSERT INTO Product
        (productCode, productName, category, quantityInStock, unitPrice, supplierName, dateReceived)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        productCode,
        productName,
        category,
        Number(quantityInStock) || 0,
        Number(unitPrice) || 0,
        supplierName,
        dateReceived,
      ]
    );
    res.status(201).json({ message: "Product created successfully.", productCode });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Product code already exists." });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;
