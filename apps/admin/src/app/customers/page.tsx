const CUSTOMERS = [
  { name: 'Aarav Mehta', email: 'aarav.mehta@example.com', country: 'India', orders: 5, spent: '₹14,260' },
  { name: 'Fatima Al-Mansoor', email: 'fatima.m@example.ae', country: 'United Arab Emirates', orders: 3, spent: 'AED 840' },
  { name: 'Khalid Al-Thani', email: 'khalid.t@example.qa', country: 'Qatar', orders: 2, spent: 'QAR 610' },
  { name: 'Riya Sharma', email: 'riya.sharma@example.in', country: 'India', orders: 4, spent: '₹9,870' },
];

export default function AdminCustomersPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          Clientele Directory
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-primary">
          Registered Customers
        </h1>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card p-6 shadow-soft">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <th className="pb-3 pr-4">Customer</th>
              <th className="pb-3 pr-4">Email</th>
              <th className="pb-3 pr-4">Country</th>
              <th className="pb-3 pr-4">Orders</th>
              <th className="pb-3">Lifetime Spend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {CUSTOMERS.map((c) => (
              <tr key={c.email} className="hover:bg-accent/35">
                <td className="py-3.5 pr-4 font-semibold text-primary">{c.name}</td>
                <td className="py-3.5 pr-4 text-muted-foreground">{c.email}</td>
                <td className="py-3.5 pr-4">{c.country}</td>
                <td className="py-3.5 pr-4 font-bold text-primary">{c.orders}</td>
                <td className="py-3.5 font-bold text-primary">{c.spent}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
