"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/lib/shop/cart";
import { collectErrors } from "@/lib/booking/schema";
import { formatPrice } from "@/lib/shop/format";
import { orderSchema } from "@/lib/shop/schema";
import type { PublicProduct } from "@/lib/shop/products";
import type { Dictionary } from "@/content/dictionaries/fr";
import type { Locale } from "@/lib/locales";

type Props = { lang: Locale; dict: Dictionary };
type Fields = { fullName: string; phone: string; email: string; note: string };

const input =
  "h-12 w-full rounded-sm border bg-white px-4 text-base text-espresso focus:outline-none focus:ring-2 focus:ring-champagne";

export default function CartView({ lang, dict }: Props) {
  const t = dict.cart;
  const { lines, ready, setQuantity, remove, clear } = useCart();
  const [products, setProducts] = useState<Record<string, PublicProduct> | null>(null);
  const [fields, setFields] = useState<Fields>({ fullName: "", phone: "", email: "", note: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<{ reference: string } | null>(null);

  const idsKey = lines.map((l) => l.id).sort().join(",");
  useEffect(() => {
    if (!ready) return;
    if (!idsKey) {
      setProducts({});
      return;
    }
    let cancelled = false;
    fetch(`/api/shop/products?ids=${idsKey}`)
      .then((r) => r.json())
      .then((j: { products: PublicProduct[] }) => {
        if (!cancelled) setProducts(Object.fromEntries(j.products.map((p) => [p.id, p])));
      })
      .catch(() => !cancelled && setProducts({}));
    return () => {
      cancelled = true;
    };
  }, [ready, idsKey]);

  const rows = useMemo(
    () =>
      lines.map((l) => {
        const product = products?.[l.id] ?? null;
        return { line: l, product, ok: !!product && product.availability !== "sold_out" };
      }),
    [lines, products],
  );
  const okRows = rows.filter((r) => r.ok);
  const hasUnavailable = rows.some((r) => !r.ok);
  const allPriced = okRows.length > 0 && okRows.every((r) => r.product!.priceXaf !== null);
  const total = allPriced ? okRows.reduce((n, r) => n + r.product!.priceXaf! * r.line.quantity, 0) : null;
  const message = (code?: string) => (code ? ((t.errors as Record<string, string>)[code] ?? t.errors.server) : undefined);

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFields((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: "" }));
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);
    if (hasUnavailable) return setServerError("unavailable");
    const payload = { ...fields, language: lang, items: okRows.map((r) => ({ id: r.line.id, quantity: r.line.quantity })) };
    const parsed = orderSchema.safeParse(payload);
    if (!parsed.success) {
      const errs = collectErrors(parsed.error);
      setErrors(errs);
      if (errs.items) return setServerError("empty_cart");
      const first = ["fullName", "phone", "email", "note"].find((k) => errs[k]);
      if (first) document.getElementById(`c-${first}`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const website = (e.currentTarget.elements.namedItem("website") as HTMLInputElement | null)?.value ?? "";
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, website }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.ok) {
        clear();
        setDone({ reference: json.reference });
      } else if (res.status === 422 && json?.errors) setErrors(json.errors);
      else setServerError(res.status === 429 ? "rate_limited" : res.status === 409 ? "unavailable" : "server");
    } catch {
      setServerError("server");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-sm border border-champagne bg-white px-6 py-10 text-center sm:px-10">
        <p className="font-serif text-4xl text-champagne" aria-hidden="true">✓</p>
        <h2 className="mt-3 font-serif text-3xl text-espresso">{t.success.title}</h2>
        <p className="mx-auto mt-4 max-w-md text-mocha">{t.success.text}</p>
        <p className="mt-8 text-xs font-medium uppercase tracking-[0.25em] text-mocha">{t.success.referenceLabel}</p>
        <p className="mt-2 font-serif text-4xl tracking-wider text-espresso" data-testid="order-reference">{done.reference}</p>
        <p className="mx-auto mt-4 max-w-sm text-sm text-mocha">{t.success.keep}</p>
        <Link href={`/${lang}/shop`} className="mt-8 inline-flex h-12 items-center rounded-full bg-espresso px-7 font-semibold text-ivory hover:bg-chocolate">{dict.shop.back}</Link>
      </div>
    );
  }

  if (!ready || products === null) return <p className="text-mocha">{t.loading}</p>;

  if (lines.length === 0) {
    return (
      <div className="text-center">
        <p className="text-lg text-mocha">{t.empty}</p>
        <Link href={`/${lang}/shop`} className="mt-6 inline-flex h-12 items-center rounded-full bg-espresso px-7 font-semibold text-ivory hover:bg-chocolate">{t.continue}</Link>
      </div>
    );
  }

  const star = <span aria-hidden="true" className="text-red-800"> *</span>;
  const border = (k: string) => (errors[k] ? "border-red-700" : "border-espresso/30 focus:border-espresso");

  return (
    <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <ul className="divide-y divide-champagne/40 border-y border-champagne/40">
          {rows.map(({ line, product, ok }) => (
            <li key={line.id} className="flex gap-4 py-5">
              <div className="h-24 w-20 shrink-0 overflow-hidden rounded-sm bg-sand">
                {product?.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={product.imageUrl} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-serif text-lg text-espresso">{product ? product.name[lang] : "—"}</p>
                {!ok ? (
                  <p className="mt-1 text-sm font-medium text-red-800">{t.unavailable}</p>
                ) : (
                  <p className="mt-1 text-sm text-mocha">{product!.priceXaf === null ? dict.shop.priceOnRequest : formatPrice(product!.priceXaf, lang)}</p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {ok && (
                    <div className="flex items-center rounded-full border border-espresso/40" role="group" aria-label={t.quantity}>
                      <button type="button" aria-label="−" onClick={() => setQuantity(line.id, line.quantity - 1)} className="h-11 w-11 text-xl">−</button>
                      <span className="min-w-8 text-center" aria-live="polite">{line.quantity}</span>
                      <button type="button" aria-label="+" onClick={() => setQuantity(line.id, line.quantity + 1)} className="h-11 w-11 text-xl">+</button>
                    </div>
                  )}
                  <button type="button" onClick={() => remove(line.id)} className="min-h-11 text-sm font-semibold text-chocolate underline underline-offset-4">{t.remove}</button>
                </div>
              </div>
              {ok && product!.priceXaf !== null && (
                <p className="shrink-0 text-right text-espresso">{formatPrice(product!.priceXaf * line.quantity, lang)}</p>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex items-center justify-between text-lg text-espresso">
          <span className="font-semibold">{t.total}</span>
          <span className="font-serif text-2xl" data-testid="cart-total">{total === null ? t.totalPending : formatPrice(total, lang)}</span>
        </div>
        <Link href={`/${lang}/shop`} className="mt-6 inline-flex min-h-11 items-center text-sm font-semibold text-chocolate underline underline-offset-4">{t.continue}</Link>
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-sm border border-champagne/60 bg-white px-5 py-6">
        <h2 className="font-serif text-2xl text-espresso">{t.checkoutTitle}</h2>
        <p className="text-sm text-mocha">{t.pickupInfo}</p>
        <p className="text-sm text-mocha">{t.required}</p>

        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
        </div>

        <div>
          <label htmlFor="c-fullName" className="block text-sm font-semibold text-espresso">{t.fields.fullName}{star}</label>
          <input id="c-fullName" value={fields.fullName} onChange={set("fullName")} autoComplete="name" aria-invalid={errors.fullName ? true : undefined} className={`${input} ${border("fullName")} mt-2`} />
          {errors.fullName && <p className="mt-2 text-sm font-medium text-red-800">{message(errors.fullName)}</p>}
        </div>
        <div>
          <label htmlFor="c-phone" className="block text-sm font-semibold text-espresso">{t.fields.phone}{star}</label>
          <input id="c-phone" type="tel" inputMode="tel" value={fields.phone} onChange={set("phone")} autoComplete="tel" placeholder="+235 …" aria-invalid={errors.phone ? true : undefined} className={`${input} ${border("phone")} mt-2`} />
          {errors.phone && <p className="mt-2 text-sm font-medium text-red-800">{message(errors.phone)}</p>}
        </div>
        <div>
          <label htmlFor="c-email" className="block text-sm font-semibold text-espresso">{t.fields.email}</label>
          <input id="c-email" type="email" inputMode="email" value={fields.email} onChange={set("email")} autoComplete="email" aria-invalid={errors.email ? true : undefined} className={`${input} ${border("email")} mt-2`} />
          {errors.email && <p className="mt-2 text-sm font-medium text-red-800">{message(errors.email)}</p>}
        </div>
        <div>
          <label htmlFor="c-note" className="block text-sm font-semibold text-espresso">{t.fields.note}</label>
          <p className="mt-1 text-sm text-mocha">{t.fields.noteHint}</p>
          <textarea id="c-note" rows={3} value={fields.note} onChange={set("note")} aria-invalid={errors.note ? true : undefined} className={`${input} ${border("note")} mt-2 h-auto py-3`} />
          {errors.note && <p className="mt-2 text-sm font-medium text-red-800">{message(errors.note)}</p>}
        </div>

        {serverError && <p role="alert" className="rounded-sm border border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">{message(serverError)}</p>}
        <button type="submit" disabled={submitting} className="h-14 w-full rounded-full bg-espresso text-lg font-semibold text-ivory transition hover:bg-chocolate disabled:opacity-60">
          {submitting ? t.sending : t.submit}
        </button>
        <p className="text-xs text-mocha">{t.privacy}</p>
      </form>
    </div>
  );
}
