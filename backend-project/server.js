import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import pool from "./config/db.js";
import auth from "./middleware/auth.js";
import authRoutes from "./routes/auth.routes.js";
import productRoutes from "./routes/product.routes.js";
import warehouseRoutes from "./routes/warehouse.routes.js";
import transactionRoutes from "./routes/transaction.routes.js";
import reportRoutes from "./routes/report.routes.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", db: "connected" });
  } catch (err) {
    res.status(500).json({ status: "error", error: err.message });
  }
});

// Public auth routes
app.use("/api/auth", authRoutes);

// Protected resource routes (require JWT)
app.use("/api/products", auth, productRoutes);
app.use("/api/warehouses", auth, warehouseRoutes);
app.use("/api/transactions", auth, transactionRoutes);
app.use("/api/reports", auth, reportRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`SMS backend running on http://localhost:${PORT}`);
});
