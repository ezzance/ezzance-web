'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Bell,
  Boxes,
  CreditCard,
  ExternalLink,
  FileText,
  FlaskConical,
  Globe2,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Tags,
  Users,
  X,
} from 'lucide-react';
import { useAdminAuth } from '@/context/admin-auth-context';
import { cn } from '@/lib/utils';

export const ADMIN_NAV_ITEMS = [
  { href: '/', label: 'Dashboard Overview', icon: LayoutDashboard },
  { href: '/products', label: 'Products', icon: Package },
  { href: '/categories', label: 'Categories', icon: Tags },
  { href: '/variants', label: 'Product Variants', icon: FlaskConical },
  { href: '/pricing', label: 'Country-Wise Pricing', icon: Globe2 },
  { href: '/inventory', label: 'Inventory & Stock', icon: Boxes },
  { href: '/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/customers', label: 'Customers', icon: Users },
  { href: '/payments', label: 'Payments & Gateways', icon: CreditCard },
  { href: '/analytics', label: 'Analytics & Reports', icon: BarChart3 },
  { href: '/banners', label: 'Homepage Banners', icon: ImageIcon },
  { href: '/cms', label: 'CMS Content', icon: FileText },
  { href: '/users', label: 'Admin Users & Roles', icon: ShieldCheck },
  { href: '/settings', label: 'Store Settings', icon: Settings },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { admin, isLoading, logout } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Render the login page without the protected sidebar shell
  if (pathname === '/login') {
    return <>{children}</>;
  }

  // Show warm light skeleton while checking auth or redirecting unauthenticated visitors to /login
  if (isLoading || !admin) {
    return (
      <div
        suppressHydrationWarning
        className="flex min-h-dvh items-center justify-center bg-background p-6"
      >
        <div
          suppressHydrationWarning
          className="rounded-2xl border border-border bg-card px-6 py-4 text-xs font-semibold text-primary shadow-soft"
        >
          Verifying Admin Session...
        </div>
      </div>
    );
  }

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div
      suppressHydrationWarning
      className="min-h-dvh bg-background text-foreground lg:grid lg:grid-cols-[17rem_1fr]"
    >
      {/* Warm Cream-Beige Desktop Sidebar (#F1D8BB / #583113 / #B47C47) */}
      <aside className="hidden border-r border-border bg-accent/65 lg:flex lg:min-h-dvh lg:flex-col lg:justify-between">
        <div>
          <div className="border-b border-border px-6 py-5">
            <Link href="/" className="block">
              <img
                src="/images/logo.png"
                alt="Ezzance Perfume Fragrance"
                className="h-10 w-auto object-contain"
              />
            </Link>
          </div>

          <nav aria-label="Admin navigation" className="space-y-1 p-3.5">
            {ADMIN_NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all',
                    active
                      ? 'bg-primary text-primary-foreground shadow-soft'
                      : 'text-foreground hover:bg-card hover:text-primary',
                  )}
                >
                  <Icon
                    className={cn(
                      'size-4 shrink-0',
                      active ? 'text-primary-foreground' : 'text-secondary',
                    )}
                  />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-border p-4 text-xs">
          <a
            href="http://localhost:3000"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-xl border border-border bg-card px-3.5 py-2.5 font-semibold text-primary shadow-2xs hover:border-secondary"
          >
            <span>View Live Storefront</span>
            <ExternalLink className="size-3.5 text-secondary" />
          </a>

          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-3.5 py-2 font-semibold text-primary hover:bg-accent"
          >
            <LogOut className="size-3.5 text-secondary" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-primary/35 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col justify-between border-r border-border bg-background p-5 shadow-elevated">
            <div>
              <div className="flex items-center justify-between border-b border-border pb-4">
                <Link href="/" onClick={() => setSidebarOpen(false)}>
                  <img
                    src="/images/logo.png"
                    alt="Ezzance Perfume Fragrance"
                    className="h-9 w-auto object-contain"
                  />
                </Link>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close sidebar"
                  className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-card text-primary"
                >
                  <X className="size-4" />
                </button>
              </div>

              <nav className="mt-4 space-y-1">
                {ADMIN_NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                  const active = isActive(href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setSidebarOpen(false)}
                      className={cn(
                        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors',
                        active
                          ? 'bg-primary text-primary-foreground'
                          : 'text-foreground hover:bg-accent',
                      )}
                    >
                      <Icon className="size-4 shrink-0" />
                      <span>{label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <button
              type="button"
              onClick={logout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-card py-2.5 text-xs font-semibold text-primary"
            >
              <LogOut className="size-3.5" /> Sign Out
            </button>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-h-dvh flex-col">
        {/* Top Admin Header Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-border bg-background/95 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-card text-primary lg:hidden"
            >
              <Menu className="size-4" />
            </button>

            <div className="relative hidden sm:block sm:w-72 md:w-96">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-secondary" />
              <input
                type="search"
                placeholder="Search products, SKUs, orders (EZ-2026-...), or customers..."
                className="h-9 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground/70 focus:border-secondary focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden rounded-full border border-border bg-accent px-3 py-1 text-[11px] font-semibold text-primary md:inline-flex">
              {admin.role} • {admin.permissions.length} Permissions
            </span>

            <button
              type="button"
              aria-label="Notifications"
              className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-primary hover:bg-accent"
            >
              <Bell className="size-4" />
            </button>

            <div className="flex items-center gap-2.5 rounded-full border border-border bg-card px-3 py-1.5">
              <span className="flex size-6 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                {admin.firstName[0]}
                {admin.lastName[0]}
              </span>
              <div className="hidden text-left text-xs sm:block">
                <p className="font-semibold leading-none text-primary">
                  {admin.firstName} {admin.lastName}
                </p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">{admin.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              title="Sign Out"
              aria-label="Sign Out"
              className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-primary hover:border-secondary hover:bg-accent"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
