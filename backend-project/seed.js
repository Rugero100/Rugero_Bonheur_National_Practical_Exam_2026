// Seed script: creates a default admin user and some sample data.
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import pool from "./config/db.js";

dotenv.config();

async function seed() {
  const username = process.env.DEFAULT_ADMIN_USERNAME || "admin";
  const password = process.env.DEFAULT_ADMIN_PASSWORD || "admin123";

  // Default admin user
  const [existing] = await pool.query("SELECT userId FROM AppUser WHERE username = ?", [username]);
  if (!existing.length) {
    const hash = await bcrypt.hash(password, 10);
    await pool.query("INSERT INTO AppUser (username, password) VALUES (?, ?)", [username, hash]);
    console.log(`Created admin user: ${username} / ${password}`);
  } else {
    console.log(`Admin user '${username}' already exists.`);
  }

  // Sample warehouses
  await pool.query(
    `INSERT IGNORE INTO Warehouse (warehouseCode, warehouseName, warehouseLocation) VALUES
       ('WH001', 'Kigali Central Warehouse', 'Nyarugenge, Kigali'),
       ('WH002', 'Gasabo Warehouse', 'Kimironko, Gasabo')`
  );

  // Sample products
  await pool.query(
    `INSERT IGNORE INTO Product
       (productCode, productName, category, quantityInStock, unitPrice, supplierName, dateReceived) VALUES
       ('P001', 'Sugar 1kg', 'Groceries', 100, 1200.00, 'Kabuye Sugar Works', '2026-05-01'),
       ('P002', 'Cooking Oil 5L', 'Groceries', 50, 9500.00, 'Mukamira Oils', '2026-05-03'),
       ('P003', 'Notebook A4', 'Stationery', 200, 800.00, 'Pelican Paper', '2026-05-05')`
  );

  console.log("Seed complete.");
  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
