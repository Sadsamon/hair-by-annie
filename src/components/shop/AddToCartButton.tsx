"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/shop/cart";
import type { Locale } from "@/lib/locales";

type Props = {
  id: string;
  lang: Locale;
  disabled?: boolean;
  withQuantity?: boolean;
  labels: { add: string; added: string; viewCart: string; quantity: string; soldOut: string };
};

export default function AddToCartButton({ id, lang, disabled, withQuantity, labels }: Props) {
  const { add } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [done, setDone] = useState(false);

  if (disabled) {
    return <p className="inline-flex h-12 items-center rounded-full bg-neutral-200 px-6 font-semibold text-neutral-600">{labels.soldOut}</p>;
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {withQuantity && (
          <div className="flex items-center rounded-full border border-espresso/40" role="group" aria-label={labels.quantity}>
            <button type="button" aria-label="−" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="h-12 w-12 text-xl text-espresso">−</button>
            <span className="min-w-8 text-center text-lg text-espresso" aria-live="polite">{quantity}</span>
            <button type="button" aria-label="+" onClick={() => setQuantity((q) => Math.min(20, q + 1))} className="h-12 w-12 text-xl text-espresso">+</button>
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            add(id, quantity);
            setDone(true);
          }}
          className="inline-flex h-12 items-center justify-center rounded-full bg-espresso px-6 font-semibold text-ivory transition hover:bg-chocolate"
        >
          {labels.add}
        </button>
      </div>
      {done && (
        <p role="status" className="mt-3 text-sm font-medium text-chocolate">
          {labels.added}.{" "}
          <Link href={`/${lang}/cart`} className="underline underline-offset-4">{labels.viewCart}</Link>
        </p>
      )}
    </div>
  );
}
