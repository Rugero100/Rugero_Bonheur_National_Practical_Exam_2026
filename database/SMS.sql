-- =============================================================
-- StockHub Ltd - Stock Management System (SMS)
-- National Practical Exam 2026
-- Author: Rugero Bonheur
-- Database: MySQL / MariaDB
-- =============================================================

CREATE DATABASE IF NOT EXISTS SMS
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE SMS;

-- -------------------------------------------------------------
-- Table: Warehouse
--   PK: warehouseCode
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Warehouse (
  warehouseCode     VARCHAR(20)   NOT NULL,
  warehouseName     VARCHAR(100)  NOT NULL,
  warehouseLocation VARCHAR(150)  NOT NULL,
  PRIMARY KEY (warehouseCode)
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Table: Product
--   PK: productCode
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Product (
  productCode     VARCHAR(20)    NOT NULL,
  productName     VARCHAR(100)   NOT NULL,
  category        VARCHAR(60)    NOT NULL,
  quantityInStock INT            NOT NULL DEFAULT 0,
  unitPrice       DECIMAL(12,2)  NOT NULL DEFAULT 0.00,
  supplierName    VARCHAR(100)   NOT NULL,
  dateReceived    DATE           NOT NULL,
  PRIMARY KEY (productCode)
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Table: StockTransaction
--   PK: transactionId (surrogate)
--   FK: productCode   -> Product(productCode)
--   FK: warehouseCode -> Warehouse(warehouseCode)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS StockTransaction (
  transactionId   INT            NOT NULL AUTO_INCREMENT,
  transactionDate DATE           NOT NULL,
  quantityMoved   INT            NOT NULL,
  transactionType ENUM('IN','OUT') NOT NULL,
  productCode     VARCHAR(20)    NOT NULL,
  warehouseCode   VARCHAR(20)    NOT NULL,
  PRIMARY KEY (transactionId),
  CONSTRAINT fk_txn_product
    FOREIGN KEY (productCode)   REFERENCES Product(productCode)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_txn_warehouse
    FOREIGN KEY (warehouseCode) REFERENCES Warehouse(warehouseCode)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Table: AppUser  (login: username + password)
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS AppUser (
  userId    INT          NOT NULL AUTO_INCREMENT,
  username  VARCHAR(50)  NOT NULL UNIQUE,
  password  VARCHAR(255) NOT NULL,         -- stored as bcrypt hash
  createdAt TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (userId)
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Helpful indexes for reporting by date / type
-- -------------------------------------------------------------
CREATE INDEX idx_txn_date ON StockTransaction (transactionDate);
CREATE INDEX idx_txn_type ON StockTransaction (transactionType);
