# Database Architecture & Entity Relationships (Phase 2)

Normalized PostgreSQL schema defined in [`prisma/schema.prisma`](../prisma/schema.prisma) and seeded via [`prisma/seed.ts`](../prisma/seed.ts).

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
  Role ||--o{ User : assigns
  Role ||--o{ RolePermission : grants
  Permission ||--o{ RolePermission : included_in
  User ||--o| Customer : profile
  User ||--o{ AuditLog : records
  Customer ||--o{ Address : owns
  Customer ||--o{ Cart : active_cart
  Customer ||--o{ Order : places
  Currency ||--o{ Country : tender
  Currency ||--o{ CountryPrice : denominates
  Country ||--o{ CountryPrice : market
  Country ||--o{ Order : destination
  Category ||--o{ Product : classifies
  Product ||--o{ ProductVariant : sizes
  Product ||--o{ ProductImage : gallery
  ProductVariant ||--o{ CountryPrice : priced_in
  ProductVariant ||--|| Inventory : stock
  Inventory ||--o{ InventoryTransaction : ledger
  Cart ||--o{ CartItem : contains
  Order ||--o{ OrderItem : snapshots
  Order ||--o{ Payment : transactions
  Payment ||--o{ PaymentEvent : webhooks
  Order ||--o{ Shipment : logistics
```

---

## 2. Complete Table Reference (25 Models)

| Domain | Models | Key Constraints & Design Rules |
| --- | --- | --- |
| **Access Control** | `Role`, `Permission`, `RolePermission`, `User` | Composite PK `(roleId, permissionId)`; unique `User.email`; soft deletion via `deletedAt`. |
| **Customers** | `Customer`, `Address` | Optional 1:1 link to `User`; multiple domestic & international `Address` records per customer. |
| **Multi-Country & Currency** | `Currency`, `Country` | ISO codes (`IN`, `AE`, `QA`, `SA`, `US`, `GB`); explicit `PaymentGateway` (`RAZORPAY` vs `STRIPE`), shipping thresholds, and `Decimal(12,2)` fees. |
| **Catalog & Variants** | `Category`, `Product`, `ProductVariant`, `ProductImage` | Each bottle volume (`30ml`, `50ml`, `100ml`) is a separate `ProductVariant` with unique `sku` and concentration (`EAU_DE_PARFUM` / `EXTRAIT_DE_PARFUM`). |
| **Multi-Country Pricing** | `CountryPrice` | Unique `(variantId, countryId)`; stores exact `Decimal(12,2)` `amount`, `compareAtAmount`, and `currencyCode`. Never auto-converted via live FX rates. |
| **Inventory Ledger** | `Inventory`, `InventoryTransaction` | 1:1 `Inventory` per `ProductVariant` (`stockOnHand`, `reservedQuantity`, `lowStockThreshold`) + immutable `InventoryTransaction` audit trail. |
| **Shopping Cart** | `Cart`, `CartItem` | Supports guest (`sessionToken`) and authenticated (`customerId`) carts; unique `(cartId, variantId)`. |
| **Orders & Snapshots** | `Order`, `OrderItem`, `Shipment` | `Order` stores `shippingAddressSnapshot` (JSON) and `Decimal(12,2)` totals. `OrderItem` stores immutable snapshots (`productNameSnapshot`, `skuSnapshot`, `unitPrice`, `lineTotal`, `currencyCode`). |
| **Payments & Webhooks** | `Payment`, `PaymentEvent` | Gateway-agnostic `Payment` linked to `Order`; `PaymentEvent` enforces idempotent webhook processing via unique `gatewayEventId`. |
| **CMS & Governance** | `Banner`, `CMSPage`, `StoreSettings`, `AuditLog` | Admin-managed hero slides, static pages, global settings singleton (`id = "default"`), and before/after JSON `AuditLog`. |
