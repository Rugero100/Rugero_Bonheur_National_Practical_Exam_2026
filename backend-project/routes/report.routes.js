import express from "express";
import pool from "../config/db.js";

const router = express.Router();

// Map period -> SQL bucket expression + label
function periodExpr(period) {
  switch (period) {
    case "weekly":
      return { bucket: "DATE_FORMAT(transactionDate, '%x-W%v')", label: "Week" };
    case "monthly":
      return { bucket: "DATE_FORMAT(transactionDate, '%Y-%m')", label: "Month" };
    case "daily":
    default:
      return { bucket: "DATE_FORMAT(transactionDate, '%Y-%m-%d')", label: "Day" };
  }
}

// GET /api/reports?period=daily|weekly|monthly
// Returns stock-in, stock-out (grouped by period) and available-stock snapshot.
router.get("/", async (req, res) => {
  const period = (req.query.period || "daily").toLowerCase();
  const { bucket, label } = periodExpr(period);

  try {
    // Stock IN grouped by period
    const [stockIn] = await pool.query(
      `SELECT ${bucket} AS period, SUM(quantityMoved) AS totalQuantity, COUNT(*) AS transactions
       FROM StockTransaction
       WHERE transactionType = 'IN'
       GROUP BY ${bucket}
       ORDER BY period DESC`
    );

    // Stock OUT grouped by period
    const [stockOut] = await pool.query(
      `SELECT ${bucket} AS period, SUM(quantityMoved) AS totalQuantity, COUNT(*) AS transactions
       FROM StockTransaction
       WHERE transactionType = 'OUT'
       GROUP BY ${bucket}
       ORDER BY period DESC`
    );

    // Available stock snapshot (current quantity per product)
    const [availableStock] = await pool.query(
      `SELECT productCode, productName, category, quantityInStock, unitPrice,
              (quantityInStock * unitPrice) AS stockValue
       FROM Product
       ORDER BY productName`
    );

    // Totals
    const [[totals]] = await pool.query(
      `SELECT
         COALESCE(SUM(CASE WHEN transactionType = 'IN'  THEN quantityMoved END), 0)  AS totalIn,
         COALESCE(SUM(CASE WHEN transactionType = 'OUT' THEN quantityMoved END), 0) AS totalOut
       FROM StockTransaction`
    );

    const totalAvailable = availableStock.reduce((s, p) => s + Number(p.quantityInStock), 0);
    const totalStockValue = availableStock.reduce((s, p) => s + Number(p.stockValue), 0);

    res.json({
      period,
      label,
      stockIn,
      stockOut,
      availableStock,
      summary: {
        totalIn: Number(totals.totalIn),
        totalOut: Number(totals.totalOut),
        totalAvailable,
        totalStockValue,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;
