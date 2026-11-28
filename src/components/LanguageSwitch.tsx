"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/lib/locales";

type Props = { lang: Locale; label: string };

export default function LanguageSwitch({ lang, label }: Props) {
  const pathname = usePathname();
  // Keep the visitor on the same page: only the language part of the address changes.
  const rest = pathname.split("/").slice(2).join("/");

  return (
    <div
      role="group"
      aria-label={label}
      className="flex items-center rounded-full border border-champagne/50 p-0.5 text-sm font-medium"
    >
      {locales.map((l) => {
        const active = l === lang;
        return (
          <Link
            key={l}
            href={`/${l}${rest ? `/${rest}` : ""}`}
            hrefLang={l}
            lang={l}
            aria-current={active ? "true" : undefined}
            className={
              "flex h-9 min-w-11 items-center justify-center rounded-full px-3 transition-colors " +
              (active
                ? "bg-champagne text-espresso"
                : "text-ivory hover:text-champagne")
            }
          >
            {l.toUpperCase()}
          </Link>
        );
      })}
    </div>
  );
}
