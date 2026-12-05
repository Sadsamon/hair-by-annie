"use client";

import Link from "next/link";
import { useCart } from "@/lib/shop/cart";
import type { Locale } from "@/lib/locales";

export default function CartLink({ lang, label }: { lang: Locale; label: string }) {
  const { count } = useCart();
  return (
    <Link
      href={`/${lang}/cart`}
      aria-label={`${label} (${count})`}
      className="relative flex h-11 w-11 items-center justify-center rounded-full border border-champagne/50 text-ivory transition hover:bg-champagne hover:text-espresso"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 8h14l-1 12H6L5 8Z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
      {count > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-champagne px-1 text-xs font-bold text-espresso">
          {count}
        </span>
      )}
    </Link>
  );
}
