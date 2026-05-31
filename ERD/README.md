# Entity Relationship Diagram (ERD) — StockHub SMS

![SMS ERD](./SMS_ERD.png)

## Entities, Primary Keys & Foreign Keys

| Entity            | Primary Key       | Foreign Keys                                   |
|-------------------|-------------------|------------------------------------------------|
| `Product`         | `productCode`     | —                                              |
| `Warehouse`       | `warehouseCode`   | —                                              |
| `StockTransaction`| `transactionId`   | `productCode` → Product, `warehouseCode` → Warehouse |

## Relationships & Cardinalities

- **Product (1) ──< StockTransaction (M)** — one product can appear in many stock transactions; each transaction concerns exactly one product.
- **Warehouse (1) ──< StockTransaction (M)** — one warehouse can have many stock transactions; each transaction happens in exactly one warehouse.

`StockTransaction` is the associative/bridge entity that links a `Product` and a `Warehouse` for every stock-in / stock-out movement. A surrogate primary key `transactionId` is used because the natural attributes (date, quantity, type) are not unique.

## Files
- `SMS_ERD.png` — rendered diagram (crow's-foot notation).
- `SMS_ERD.drawio` — editable diagram, open with [draw.io / diagrams.net](https://app.diagrams.net).
- `SMS_ERD.mmd` — Mermaid source of the diagram.
