"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import LanguageSwitch from "./LanguageSwitch";
import CartLink from "./shop/CartLink";
import type { Dictionary } from "@/content/dictionaries/fr";
import type { Locale } from "@/lib/locales";

type Props = { lang: Locale; dict: Dictionary };

const navItems = [
  { key: "home", path: "" },
  { key: "services", path: "/services" },
  { key: "gallery", path: "/gallery" },
  { key: "shop", path: "/shop" },
  { key: "about", path: "/about" },
  { key: "contact", path: "/contact" },
] as const;

export default function SiteHeader({ lang, dict }: Props) {
  const [open, setOpen] = useState(false);
  const bookHref = `/${lang}/book`;

  return (
    <header className="sticky top-0 z-40 border-b border-champagne/20 bg-espresso/95 text-ivory backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:h-20 lg:px-8">
        <Link href={`/${lang}`} className="mr-auto flex items-center" aria-label="Hair by Annie">
          <Image
            src="/brand/logo-white.png"
            alt="Hair by Annie, Where Beauty Meets Talent"
            width={520}
            height={328}
            priority
            className="h-12 w-auto lg:h-14"
          />
        </Link>

        <nav aria-label={dict.a11y.mainNav} className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.key}
              href={`/${lang}${item.path}`}
              className="text-sm tracking-wide text-ivory/90 transition-colors hover:text-champagne"
            >
              {dict.nav[item.key]}
            </Link>
          ))}
        </nav>

        <LanguageSwitch lang={lang} label={dict.a11y.language} />
        <CartLink lang={lang} label={dict.shop.cartLabel} />

        <Link
          href={bookHref}
          className="hidden h-11 items-center rounded-full bg-champagne px-5 text-sm font-semibold text-espresso transition-colors hover:bg-sand lg:inline-flex"
        >
          {dict.cta.book}
        </Link>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? dict.a11y.closeMenu : dict.a11y.openMenu}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-champagne/50 lg:hidden"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            {open ? (
              <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            ) : (
              <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          aria-label={dict.a11y.mainNav}
          className="border-t border-champagne/20 bg-espresso px-4 pb-6 pt-2 lg:hidden"
        >
          <ul className="flex flex-col">
            {navItems.map((item) => (
              <li key={item.key}>
                <Link
                  href={`/${lang}${item.path}`}
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center border-b border-champagne/10 text-base text-ivory"
                >
                  {dict.nav[item.key]}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={bookHref}
            onClick={() => setOpen(false)}
            className="mt-5 flex h-12 items-center justify-center rounded-full bg-champagne text-base font-semibold text-espresso"
          >
            {dict.cta.book}
          </Link>
        </nav>
      )}
    </header>
  );
}
