import express from "express";
import pool from "../config/db.js";

const router = express.Router();

// GET /api/warehouses  -> retrieve all warehouses (needed for dropdowns & reports)
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM Warehouse ORDER BY warehouseName");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/warehouses  -> INSERT a new warehouse
router.post("/", async (req, res) => {
  const { warehouseCode, warehouseName, warehouseLocation } = req.body;

  if (!warehouseCode || !warehouseName || !warehouseLocation) {
    return res.status(400).json({ message: "All warehouse fields are required." });
  }

  try {
    await pool.query(
      `INSERT INTO Warehouse (warehouseCode, warehouseName, warehouseLocation)
       VALUES (?, ?, ?)`,
      [warehouseCode, warehouseName, warehouseLocation]
    );
    res.status(201).json({ message: "Warehouse created successfully.", warehouseCode });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Warehouse code already exists." });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;
