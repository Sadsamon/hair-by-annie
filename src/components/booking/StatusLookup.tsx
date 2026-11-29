"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/content/dictionaries/fr";
import type { Locale } from "@/lib/locales";

type Props = { lang: Locale; dict: Dictionary };
type Booking = {
  reference: string;
  status: "pending" | "approved" | "declined" | "alternative_proposed" | "cancelled";
  created_at: string;
  service: string;
  preferred_date: string;
  preferred_time: string;
  proposed_date: string | null;
  proposed_time: string | null;
  admin_note: string | null;
  quote_note: string | null;
};

const badge: Record<Booking["status"], string> = {
  pending: "bg-sand text-chocolate",
  approved: "bg-green-100 text-green-900",
  declined: "bg-red-100 text-red-900",
  alternative_proposed: "bg-champagne/40 text-espresso",
  cancelled: "bg-neutral-200 text-neutral-800",
};

const inputClass =
  "h-12 w-full rounded-sm border border-espresso/30 bg-white px-4 text-base text-espresso focus:border-espresso focus:outline-none focus:ring-2 focus:ring-champagne";

export default function StatusLookup({ lang, dict }: Props) {
  const t = dict.status;
  const [reference, setReference] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<"not_found" | "error" | null>(null);
  const [booking, setBooking] = useState<Booking | null>(null);

  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("ref");
    if (ref) setReference(ref.toUpperCase());
  }, []);

  const locale = lang === "fr" ? "fr-FR" : "en-GB";
  const day = (iso: string) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale, { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const slot = (date: string, time: string | null) =>
    `${day(date)}${time ? `, ${dict.booking.times[time as keyof typeof dict.booking.times] ?? time}` : ""}`;
  const serviceName = (s: string) =>
    s === "other" ? dict.booking.fields.serviceOther : (dict.services.items[s as keyof typeof dict.services.items]?.name ?? s);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBooking(null);
    setLoading(true);
    try {
      const res = await fetch("/api/booking-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference, phone }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.ok) setBooking(json.booking as Booking);
      else setError(res.status === 404 ? "not_found" : "error");
    } catch {
      setError("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <form onSubmit={onSubmit} className="space-y-6">
        <div>
          <label htmlFor="s-ref" className="block text-sm font-semibold text-espresso">{t.reference}</label>
          <p className="mt-1 text-sm text-mocha">{t.referenceHint}</p>
          <input id="s-ref" value={reference} onChange={(e) => setReference(e.target.value.toUpperCase())} autoCapitalize="characters" autoComplete="off" className={`${inputClass} mt-2 uppercase tracking-wider`} required />
        </div>
        <div>
          <label htmlFor="s-phone" className="block text-sm font-semibold text-espresso">{t.phone}</label>
          <input id="s-phone" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="+235 …" className={`${inputClass} mt-2`} required />
        </div>
        <button type="submit" disabled={loading} className="inline-flex h-13 w-full items-center justify-center rounded-full bg-espresso px-8 font-semibold text-ivory transition hover:bg-chocolate disabled:opacity-60 sm:w-auto">
          {loading ? t.checking : t.submit}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-6 rounded-sm border border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">
          {error === "not_found" ? t.notFound : t.error}
        </p>
      )}

      {booking && (
        <section aria-live="polite" className="mt-10 rounded-sm border border-champagne bg-white px-6 py-8">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-mocha">{t.summary}</p>
          <p className="mt-2 font-serif text-3xl tracking-wider text-espresso">{booking.reference}</p>
          <p className={`mt-4 inline-flex rounded-full px-4 py-1.5 text-sm font-semibold ${badge[booking.status]}`} data-testid="status">
            {t.labels[booking.status]}
          </p>
          <p className="mt-4 text-lg text-espresso">{t.descriptions[booking.status]}</p>

          <dl className="mt-6 space-y-4 border-t border-champagne/40 pt-6 text-espresso">
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.2em] text-mocha">{dict.booking.fields.service}</dt>
              <dd className="mt-1">{serviceName(booking.service)}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.2em] text-mocha">{t.requested}</dt>
              <dd className="mt-1">{slot(booking.preferred_date, booking.preferred_time)}</dd>
            </div>
            {booking.proposed_date && (
              <div>
                <dt className="text-xs font-medium uppercase tracking-[0.2em] text-mocha">{t.proposed}</dt>
                <dd className="mt-1 font-semibold">{slot(booking.proposed_date, booking.proposed_time)}</dd>
              </div>
            )}
            {booking.admin_note && (
              <div>
                <dt className="text-xs font-medium uppercase tracking-[0.2em] text-mocha">{t.message}</dt>
                <dd className="mt-1 whitespace-pre-line">{booking.admin_note}</dd>
              </div>
            )}
            {booking.quote_note && (
              <div>
                <dt className="text-xs font-medium uppercase tracking-[0.2em] text-mocha">{t.quote}</dt>
                <dd className="mt-1 whitespace-pre-line">{booking.quote_note}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.2em] text-mocha">{t.sent}</dt>
              <dd className="mt-1">
                {new Date(booking.created_at).toLocaleDateString(locale, { timeZone: "Africa/Ndjamena", day: "numeric", month: "long", year: "numeric" })}
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={`/${lang}/contact`} className="inline-flex h-12 items-center justify-center rounded-full bg-espresso px-7 font-semibold text-ivory hover:bg-chocolate">
              {t.contactAnnie}
            </Link>
            <Link href={`/${lang}/book`} className="inline-flex h-12 items-center justify-center rounded-full border border-espresso px-7 font-semibold text-espresso hover:bg-espresso hover:text-ivory">
              {t.newRequest}
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
