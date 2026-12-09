'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, MapPin, Plus, Trash2 } from 'lucide-react';
import { notify } from '@/lib/notify';

interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<SavedAddress[]>([
    {
      id: 'addr-1',
      label: 'Primary Residence (India)',
      fullName: 'Aarav Mehta',
      phone: '+91 98765 43210',
      line1: '42 Atelier Residency, Linking Road, Bandra West',
      city: 'Mumbai, Maharashtra',
      postalCode: '400050',
      country: 'India',
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'Dubai Office (UAE)',
      fullName: 'Aarav Mehta',
      phone: '+971 50 987 6543',
      line1: 'Building 7, Dubai Design District (d3)',
      city: 'Dubai',
      postalCode: '00000',
      country: 'United Arab Emirates',
      isDefault: false,
    },
  ]);

  const handleRemove = (id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    notify.info('Address removed.');
  };

  const handleAddDemo = () => {
    const next: SavedAddress = {
      id: `addr-${Date.now()}`,
      label: 'Doha Residence (Qatar)',
      fullName: 'Aarav Mehta',
      phone: '+974 5512 3456',
      line1: 'Tower 14, The Pearl-Qatar, Porto Arabia',
      city: 'Doha',
      postalCode: '12345',
      country: 'Qatar',
      isDefault: false,
    };
    setAddresses((prev) => [...prev, next]);
    notify.success('New delivery address added.');
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        href="/account"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-primary"
      >
        <ArrowLeft className="size-3.5" /> Back to My Account
      </Link>

      <div className="mt-4 flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold text-primary sm:text-4xl">
            Saved Delivery Addresses
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Manage your domestic and international shipping destinations.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddDemo}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-soft hover:bg-secondary"
        >
          <Plus className="size-4" /> Add New Address
        </button>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {addresses.map((addr) => (
          <div
            key={addr.id}
            className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-soft"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
                  <MapPin className="size-3.5 text-secondary" />
                  {addr.label}
                </span>
                {addr.isDefault && (
                  <span className="rounded bg-accent px-2 py-0.5 text-[10px] font-bold text-primary">
                    Default
                  </span>
                )}
              </div>

              <p className="mt-3 font-semibold text-primary">{addr.fullName}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {addr.line1}
                <br />
                {addr.city} — {addr.postalCode}
                <br />
                {addr.country}
              </p>
              <p className="mt-2 text-xs font-medium text-secondary">{addr.phone}</p>
            </div>

            <div className="mt-5 flex items-center justify-end border-t border-border/60 pt-3">
              <button
                type="button"
                onClick={() => handleRemove(addr.id)}
                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="size-3.5" /> Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
