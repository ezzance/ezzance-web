'use client';

import { useState } from 'react';
import { ADMIN_ORDERS } from '@/lib/admin-data';
import { notify } from '@/lib/notify';

const STATUSES = ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState(ADMIN_ORDERS);

  const updateStatus = (id: string, nextStatus: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, orderStatus: nextStatus } : o)),
    );
    notify.success(`Order ${id} updated to ${nextStatus}.`);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          Order Fulfillment Lifecycle
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-primary">
          Multi-Country Orders
        </h1>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card p-6 shadow-soft">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <th className="pb-3 pr-4">Order #</th>
              <th className="pb-3 pr-4">Date</th>
              <th className="pb-3 pr-4">Customer</th>
              <th className="pb-3 pr-4">Country</th>
              <th className="pb-3 pr-4">Amount</th>
              <th className="pb-3 pr-4">Gateway</th>
              <th className="pb-3">Lifecycle Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-accent/35">
                <td className="py-4 pr-4 font-bold text-primary">{o.id}</td>
                <td className="py-4 pr-4 text-muted-foreground">{o.date}</td>
                <td className="py-4 pr-4">
                  <p className="font-semibold text-foreground">{o.customer}</p>
                  <p className="text-[11px] text-muted-foreground">{o.email}</p>
                </td>
                <td className="py-4 pr-4">{o.country}</td>
                <td className="py-4 pr-4 font-bold text-primary">{o.amount}</td>
                <td className="py-4 pr-4">
                  <span className="rounded-md border border-border bg-background px-2.5 py-0.5 font-semibold text-primary">
                    {o.gateway} ({o.paymentStatus})
                  </span>
                </td>
                <td className="py-4">
                  <select
                    aria-label={`Order status for ${o.id}`}
                    value={o.orderStatus}
                    onChange={(e) => updateStatus(o.id, e.target.value)}
                    className="h-8 rounded-lg border border-border bg-accent px-2.5 text-xs font-bold text-primary focus:border-secondary focus:outline-none"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
