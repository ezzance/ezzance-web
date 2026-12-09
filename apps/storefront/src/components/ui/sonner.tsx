'use client';

import { Toaster as Sonner, type ToasterProps } from 'sonner';

export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="light"
      position="top-right"
      closeButton
      toastOptions={{
        classNames: {
          toast:
            'rounded-xl border border-border bg-card text-foreground font-sans shadow-card',
          title: 'font-semibold text-foreground',
          description: 'text-muted-foreground',
          actionButton: 'bg-primary text-primary-foreground',
          cancelButton: 'bg-accent text-accent-foreground',
        },
      }}
      {...props}
    />
  );
}
