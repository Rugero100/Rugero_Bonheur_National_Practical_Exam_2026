import express from "express";
import pool from "../config/db.js";

const router = express.Router();

// Adjust product stock by a signed amount based on transaction type
function signedQty(type, qty) {
  return type === "IN" ? Number(qty) : -Number(qty);
}

// GET /api/transactions  -> RETRIEVE all transactions (joined with product & warehouse names)
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT t.transactionId, t.transactionDate, t.quantityMoved, t.transactionType,
              t.productCode, p.productName,
              t.warehouseCode, w.warehouseName
       FROM StockTransaction t
       JOIN Product p   ON p.productCode   = t.productCode
       JOIN Warehouse w ON w.warehouseCode = t.warehouseCode
       ORDER BY t.transactionDate DESC, t.transactionId DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/transactions/:id  -> RETRIEVE one transaction
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM StockTransaction WHERE transactionId = ?",
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: "Transaction not found." });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/transactions  -> INSERT a transaction and update product stock
router.post("/", async (req, res) => {
  const { transactionDate, quantityMoved, transactionType, productCode, warehouseCode } = req.body;

  if (!transactionDate || !quantityMoved || !transactionType || !productCode || !warehouseCode) {
    return res.status(400).json({ message: "All transaction fields are required." });
  }
  if (!["IN", "OUT"].includes(transactionType)) {
    return res.status(400).json({ message: "transactionType must be IN or OUT." });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO StockTransaction
         (transactionDate, quantityMoved, transactionType, productCode, warehouseCode)
       VALUES (?, ?, ?, ?, ?)`,
      [transactionDate, Number(quantityMoved), transactionType, productCode, warehouseCode]
    );

    await conn.query(
      "UPDATE Product SET quantityInStock = quantityInStock + ? WHERE productCode = ?",
      [signedQty(transactionType, quantityMoved), productCode]
    );

    await conn.commit();
    res.status(201).json({ message: "Transaction recorded.", transactionId: result.insertId });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ message: "Server error", error: err.message });
  } finally {
    conn.release();
  }
});

// PUT /api/transactions/:id  -> UPDATE a transaction (re-adjust stock)
router.put("/:id", async (req, res) => {
  const { transactionDate, quantityMoved, transactionType, productCode, warehouseCode } = req.body;

  if (!transactionDate || !quantityMoved || !transactionType || !productCode || !warehouseCode) {
    return res.status(400).json({ message: "All transaction fields are required." });
  }
  if (!["IN", "OUT"].includes(transactionType)) {
    return res.status(400).json({ message: "transactionType must be IN or OUT." });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.query(
      "SELECT * FROM StockTransaction WHERE transactionId = ?",
      [req.params.id]
    );
    if (!rows.length) {
      await conn.rollback();
      return res.status(404).json({ message: "Transaction not found." });
    }
    const old = rows[0];

    // Reverse old stock effect on its product
    await conn.query(
      "UPDATE Product SET quantityInStock = quantityInStock - ? WHERE productCode = ?",
      [signedQty(old.transactionType, old.quantityMoved), old.productCode]
    );

    // Apply new transaction
    await conn.query(
      `UPDATE StockTransaction
         SET transactionDate = ?, quantityMoved = ?, transactionType = ?, productCode = ?, warehouseCode = ?
       WHERE transactionId = ?`,
      [transactionDate, Number(quantityMoved), transactionType, productCode, warehouseCode, req.params.id]
    );

    // Apply new stock effect
    await conn.query(
      "UPDATE Product SET quantityInStock = quantityInStock + ? WHERE productCode = ?",
      [signedQty(transactionType, quantityMoved), productCode]
    );

    await conn.commit();
    res.json({ message: "Transaction updated." });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ message: "Server error", error: err.message });
  } finally {
    conn.release();
  }
});

// DELETE /api/transactions/:id  -> DELETE a transaction (reverse stock effect)
router.delete("/:id", async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.query(
      "SELECT * FROM StockTransaction WHERE transactionId = ?",
      [req.params.id]
    );
    if (!rows.length) {
      await conn.rollback();
      return res.status(404).json({ message: "Transaction not found." });
    }
    const old = rows[0];

    await conn.query(
      "UPDATE Product SET quantityInStock = quantityInStock - ? WHERE productCode = ?",
      [signedQty(old.transactionType, old.quantityMoved), old.productCode]
    );

    await conn.query("DELETE FROM StockTransaction WHERE transactionId = ?", [req.params.id]);

    await conn.commit();
    res.json({ message: "Transaction deleted." });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ message: "Server error", error: err.message });
  } finally {
    conn.release();
  }
});

export default router;
