# StockHub Ltd — Stock Management System (SMS)

National Practical Exam 2026 — Full-stack web application by **Rugero Bonheur**.

StockHub Ltd (Kigali, Rwanda) is a wholesale/retail product distribution company. This system
replaces their manual, paper-based stock tracking with a web application that digitally records
products, warehouses and stock movements, and automatically generates inventory reports.

## Tech Stack
- **Frontend:** React.js (Vite) + Tailwind CSS + React Router + Axios
- **Backend:** Node.js + Express.js
- **Database:** MySQL / MariaDB
- **Auth:** JWT (username + password, bcrypt-hashed)

## Project Structure
```
Rugero_Bonheur_National_Practical_Exam_2026/
├── ERD/                  # Entity Relationship Diagram (PNG, draw.io, Mermaid)
├── database/SMS.sql      # SMS database schema (Product, Warehouse, StockTransaction, AppUser)
├── backend-project/      # Express + MySQL REST API
└── frontend-project/     # React + Tailwind UI
```

## Features
- **Login / Logout** with a user account (username + password).
- **Product** page — insert products and view the product list.
- **Warehouse** page — insert warehouses and view the warehouse list.
- **Transactions** page — full CRUD (Create, Read, Update, Delete) on stock in/out movements.
  Each transaction automatically updates the product's `quantityInStock`.
- **Reports** page — **daily / weekly / monthly** reports for **available stock, stock in and stock out**.
- Responsive UI (mobile menu + responsive tables/grids) built with Tailwind CSS.

CRUD scope (per exam requirements):
- **Insert** is available on all three forms (Product, Warehouse, Transactions).
- **Delete, Update and Retrieve** are available on the Transactions form.

## Setup

### 1. Database
```bash
mysql -u root -p < database/SMS.sql
# create an app user (or use root) and grant access to the SMS database
```

### 2. Backend (`backend-project`)
```bash
cd backend-project
cp .env.example .env      # set DB credentials + JWT secret
npm install
npm run seed              # creates default admin (admin / admin123) + sample data
npm start                 # http://localhost:5000
```

### 3. Frontend (`frontend-project`)
```bash
cd frontend-project
cp .env.example .env      # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev               # http://localhost:5173
```

### Default login
```
username: admin
password: admin123
```

## API Endpoints
| Method | Endpoint                       | Description                         |
|--------|--------------------------------|-------------------------------------|
| POST   | `/api/auth/register`           | Create a user account               |
| POST   | `/api/auth/login`              | Login, returns JWT                  |
| GET/POST | `/api/products`              | List / insert products              |
| GET/POST | `/api/warehouses`            | List / insert warehouses            |
| GET/POST/PUT/DELETE | `/api/transactions` | Full CRUD on stock transactions  |
| GET    | `/api/reports?period=daily\|weekly\|monthly` | Inventory reports     |

All resource endpoints require an `Authorization: Bearer <token>` header.
