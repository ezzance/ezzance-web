# REST API Documentation (Phases 3 & 5 Complete)

Base URL: `http://localhost:4000/api/v1`  
Interactive Swagger UI: `http://localhost:4000/api/docs`

---

## 1. Response Envelopes

### Standard Success Envelope (`200` / `201`)
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {}
}
```

### Standard Error Envelope (`400` / `401` / `403` / `404` / `409` / `422` / `429` / `500`)
```json
{
  "success": false,
  "statusCode": 422,
  "error": {
    "code": "INSUFFICIENT_STOCK",
    "message": "Requested quantity exceeds available stock.",
    "details": {}
  },
  "timestamp": "2026-11-21T17:00:00.000Z",
  "path": "/api/v1/orders"
}
```

---

## 2. Complete Endpoint Reference

### Health & System
| Method & Path | Access | Description |
| --- | --- | --- |
| `GET /api/v1/health` | Public | Liveness & Neon PostgreSQL readiness check (`"database": "up"`). |

### Authentication & RBAC
| Method & Path | Access | Description |
| --- | --- | --- |
| `POST /api/v1/auth/register` | Public | Register a customer account & set HTTP-only `access_token` / `refresh_token` cookies. |
| `POST /api/v1/auth/login` | Public | Customer or staff login; issues access & refresh tokens + cookies. |
| `POST /api/v1/auth/admin/login` | Public | Admin dashboard login (rejects `CUSTOMER` role with `403`). |
| `POST /api/v1/auth/refresh` | Public | Rotate access & refresh tokens using `refresh_token` cookie. |
| `POST /api/v1/auth/logout` | Public | Clear auth cookies and revoke stored refresh token hash. |
| `GET /api/v1/auth/me` | Authenticated | Return authenticated user profile, role, and permission codes. |

### Users, Roles & Customers
| Method & Path | Access | Description |
| --- | --- | --- |
| `GET /api/v1/users` | `settings.manage` | List all users and assigned roles. |
| `GET /api/v1/users/roles` | `settings.manage` | List all RBAC roles and permissions. |
| `POST /api/v1/users` | `settings.manage` | Create a new admin staff user. |
| `GET /api/v1/customers` | `customers.manage` | List all customer profiles (Admin). |
| `GET /api/v1/customers/me` | Authenticated | Get logged-in customer's profile & saved addresses. |
| `POST /api/v1/customers/me/addresses` | Authenticated | Add a delivery address in a supported country. |
| `DELETE /api/v1/customers/me/addresses/:id` | Authenticated | Remove a saved customer address. |

### Multi-Country, Currency, Catalog & Inventory
| Method & Path | Access | Description |
| --- | --- | --- |
| `GET /api/v1/currencies` | Public | List active currencies (`INR`, `AED`, `QAR`, `SAR`, `USD`, `GBP`). |
| `GET /api/v1/countries` | Public | List active countries with currency, gateway (`RAZORPAY` vs `STRIPE`), and shipping thresholds. |
| `GET /api/v1/countries/:code` | Public | Get a country by ISO code (`IN`, `AE`, `QA`, `SA`, `US`, `GB`). |
| `GET /api/v1/categories` | Public | List fragrance families with active product counts. |
| `GET /api/v1/categories/:slug` | Public | Get fragrance family details and products by slug. |
| `POST /api/v1/categories` | `categories.manage` | Create a new fragrance family. |
| `PATCH /api/v1/categories/:id` | `categories.manage` | Update a fragrance family. |
| `DELETE /api/v1/categories/:id` | `categories.manage` | Soft-delete a fragrance family. |
| `GET /api/v1/products` | Public | List products with `30ml`/`50ml`/`100ml` variants, stock, and country-specific prices. |
| `GET /api/v1/products/:id` | Public | Get product details by slug or UUID (`?country=AE`). |
| `POST /api/v1/products` | `products.write` | Create a fragrance and auto-provision `30ml`/`50ml`/`100ml` variants, stock, and multi-country prices. |
| `PATCH /api/v1/products/:id` | `products.write` | Update product details or flags. |
| `DELETE /api/v1/products/:id` | `products.write` | Soft-delete a product. |
| `GET /api/v1/variants` | Public | List all bottle size variants with SKU, stock, and prices. |
| `POST /api/v1/variants` | `products.write` | Add a new bottle variant and initial inventory record. |
| `GET /api/v1/pricing` | Public | Get manually configured selling price matrix (`?country=IN`). |
| `PATCH /api/v1/pricing` | `pricing.manage` | Upsert exact selling price and compare-at price for a `(sku, countryCode)` pair. |
| `GET /api/v1/inventory` | `inventory.manage` | List variant inventory balances and recent `InventoryTransaction` audit entries. |
| `POST /api/v1/inventory/adjust` | `inventory.manage` | Adjust variant stock inside a transaction and record an `InventoryTransaction`. |

### Shopping Cart, Checkout & Order Lifecycle (Phase 5)
| Method & Path | Access | Description |
| --- | --- | --- |
| `GET /api/v1/cart/:sessionToken` | Public | Retrieve persistent cart with server-calculated country subtotal, shipping, and total. |
| `POST /api/v1/cart/items` | Public | Add a variant SKU to the cart with stock validation. |
| `PATCH /api/v1/cart/:sessionToken/items/:itemId` | Public | Update cart item quantity. |
| `DELETE /api/v1/cart/:sessionToken/items/:itemId` | Public | Remove an item from the cart. |
| `POST /api/v1/checkout/validate` | Public | Server-side verification of country, currency, stock availability, payment gateway eligibility (`RAZORPAY` for India vs `STRIPE` for International), and totals. |
| `POST /api/v1/orders` | Public | Atomic transactional order creation: deducts stock, logs `InventoryTransaction`, saves immutable `OrderItem` & address snapshots. |
| `GET /api/v1/orders` | `orders.manage` | List all multi-country orders (Admin). |
| `GET /api/v1/orders/track/:orderNumber` | Public | Public order tracking lookup by order number (`EZ-2026-...`). |
| `GET /api/v1/orders/:id` | Public | Get order snapshot by UUID or orderNumber. |
| `PATCH /api/v1/orders/:id/status` | `orders.manage` | Validated order lifecycle transition (`PENDING` → `CONFIRMED` → `PROCESSING` → `SHIPPED` → `DELIVERED`, or `CANCELLED` with automatic stock restoration). |

### Payments & Idempotent Webhooks (Razorpay + Stripe — Phase 5)
| Method & Path | Access | Description |
| --- | --- | --- |
| `GET /api/v1/payments` | `payments.manage` | List all Razorpay and Stripe payment transactions & webhook events. |
| `POST /api/v1/payments/create-session` | Public | Generate a backend payment request (`Razorpay Order` for India or `Stripe PaymentIntent` for International) with duplicate-payment prevention. |
| `POST /api/v1/payments/razorpay/verify` | Public | Verify Razorpay HMAC-SHA256 signature (`orderId|paymentId`) and transition order to `CONFIRMED` + `CAPTURED`. |
| `POST /api/v1/payments/stripe/verify` | Public | Verify Stripe PaymentIntent server-side and transition international order to `CONFIRMED` + `CAPTURED`. |
| `POST /api/v1/payments/webhooks/razorpay` | Public (Webhook) | Idempotent Razorpay webhook receiver (`x-razorpay-signature` verified, deduplicated via `PaymentEvent.gatewayEventId`). |
| `POST /api/v1/payments/webhooks/stripe` | Public (Webhook) | Idempotent Stripe webhook receiver (`stripe-signature` verified, deduplicated via `PaymentEvent.gatewayEventId`). |
| `POST /api/v1/payments/:id/refund` | `payments.manage` | Process a full or partial refund on a captured payment. |

### Analytics, CMS & Store Settings (Phase 5)
| Method & Path | Access | Description |
| --- | --- | --- |
| `GET /api/v1/analytics/overview` | `analytics.read` | Multi-currency revenue totals, order counts, low-stock alerts, and per-country breakdown. |
| `GET /api/v1/cms/banners` | Public | List active homepage banners. |
| `POST /api/v1/cms/banners` | `cms.manage` | Create a new homepage banner. |
| `GET /api/v1/cms/pages` | Public | List published CMS pages (`/about`, `/terms`, `/privacy`). |
| `GET /api/v1/settings` | Public | Get global store settings. |
| `PATCH /api/v1/settings` | `settings.manage` | Update store settings. |
| `GET /api/v1/settings/audit-logs` | `settings.manage` | Retrieve administrative audit log history. |
