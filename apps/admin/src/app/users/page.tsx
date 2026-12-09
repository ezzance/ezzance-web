const ADMIN_USERS = [
  { name: 'Ezzance Director', email: 'director@ezzance.com', role: 'SUPER_ADMIN', permissions: 'Full Access (Products, Pricing, Orders, Payments, Users)' },
  { name: 'Atelier Catalog Manager', email: 'catalog@ezzance.com', role: 'CATALOG_ADMIN', permissions: 'Products, Variants, Categories, Inventory, Banners' },
  { name: 'Fulfillment & Logistics Lead', email: 'logistics@ezzance.com', role: 'OPERATIONS_ADMIN', permissions: 'Orders, Shipments, Inventory Ledger' },
];

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          Role-Based Access Control (RBAC)
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-primary">
          Admin Users &amp; Permissions
        </h1>
      </div>

      <div className="grid gap-4">
        {ADMIN_USERS.map((u) => (
          <div
            key={u.email}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 shadow-soft sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-lg font-semibold text-primary">
                  {u.name}
                </h2>
                <span className="rounded-md bg-accent px-2.5 py-0.5 text-[11px] font-bold text-primary">
                  {u.role}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{u.email}</p>
              <p className="mt-1 text-xs font-medium text-secondary">
                Permissions: {u.permissions}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
