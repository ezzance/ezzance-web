'use client';

import { useState } from 'react';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { notify } from '@/lib/notify';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Fragrance Consultation');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || !message.trim()) {
      notify.error('Please complete all required fields.');
      return;
    }
    notify.success('Thank you. Our Atelier Concierge will reply within 24 hours.');
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="border-b border-border pb-8">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          Atelier Concierge
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-primary sm:text-5xl">
          Contact Ezzance
        </h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          Need a personalized scent recommendation, bulk corporate gifting quote, or
          international order assistance? Our fragrance specialists are here to help.
        </p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        {/* Left: Contact Cards */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <div className="flex items-start gap-4">
              <Mail className="mt-1 size-5 text-secondary" />
              <div>
                <h2 className="font-display text-lg font-semibold text-primary">
                  Concierge Email
                </h2>
                <p className="mt-1 text-sm font-medium text-primary">
                  concierge@ezzance.com
                </p>
                <p className="text-xs text-muted-foreground">
                  Orders: support@ezzance.com
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <div className="flex items-start gap-4">
              <Phone className="mt-1 size-5 text-secondary" />
              <div>
                <h2 className="font-display text-lg font-semibold text-primary">
                  Direct WhatsApp &amp; Phone
                </h2>
                <p className="mt-1 text-sm font-medium text-primary">
                  India: +91 98765 43210
                </p>
                <p className="text-sm font-medium text-primary">
                  UAE &amp; GCC: +971 50 123 4567
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <div className="flex items-start gap-4">
              <MapPin className="mt-1 size-5 text-secondary" />
              <div>
                <h2 className="font-display text-lg font-semibold text-primary">
                  Atelier Dispatch Hubs
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Mumbai &amp; Kochi (India) • Dubai Design District (UAE) • Doha (Qatar)
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <div className="flex items-start gap-4">
              <Clock className="mt-1 size-5 text-secondary" />
              <div>
                <h2 className="font-display text-lg font-semibold text-primary">
                  Concierge Hours
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Monday – Saturday: 10:00 AM – 8:00 PM (IST / GST)
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Contact Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8"
          >
            <h2 className="font-display text-2xl font-semibold text-primary">
              Send a Message to Our Perfumers
            </h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-primary">Your Name *</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Mehta"
                  className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-primary">
                  Email Address *
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-primary">Topic</span>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
                >
                  <option>Fragrance Consultation</option>
                  <option>Order Status &amp; Shipping</option>
                  <option>Multi-Country Pricing &amp; Customs</option>
                  <option>Corporate &amp; Wedding Gifting</option>
                </select>
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-primary">Message *</span>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us which fragrance notes or occasions you are looking for..."
                  className="mt-1.5 w-full rounded-lg border border-border bg-background p-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
                />
              </label>
            </div>

            <button
              type="submit"
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-soft hover:bg-secondary"
            >
              <Send className="size-4" />
              Send Message
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
