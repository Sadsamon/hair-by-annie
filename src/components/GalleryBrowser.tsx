"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Lightbox from "./Lightbox";
import { categoryOrder, type GalleryCategory, type GalleryItem } from "@/content/gallery";
import type { Dictionary } from "@/content/dictionaries/fr";
import type { Locale } from "@/lib/locales";

type Props = { lang: Locale; dict: Dictionary; items: GalleryItem[] };
type Filter = "all" | GalleryCategory;

function isFilter(value: string | null): value is Filter {
  return value === "all" || (categoryOrder as string[]).includes(value ?? "");
}

export default function GalleryBrowser({ lang, dict, items }: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const trigger = useRef<HTMLElement | null>(null);

  // A link such as /fr/gallery?category=twists opens with that filter selected.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("category");
    if (isFilter(wanted)) setFilter(wanted);
  }, []);

  const visible = useMemo(
    () => (filter === "all" ? items : items.filter((i) => i.category === filter)),
    [items, filter],
  );

  const counts = useMemo(() => {
    const c: Partial<Record<GalleryCategory, number>> = {};
    for (const i of items) c[i.category] = (c[i.category] ?? 0) + 1;
    return c;
  }, [items]);

  const chooseFilter = (next: Filter) => {
    setFilter(next);
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", next);
    window.history.replaceState(null, "", url.toString());
  };

  const close = useCallback(() => {
    setOpenIndex(null);
    trigger.current?.focus();
  }, []);

  const chip = (active: boolean) =>
    "h-11 shrink-0 rounded-full border px-5 text-sm font-medium transition-colors " +
    (active
      ? "border-espresso bg-espresso text-ivory"
      : "border-espresso/30 text-espresso hover:border-espresso");

  return (
    <div>
      <div
        role="group"
        aria-label={dict.gallery.filterLabel}
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-3 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
      >
        <button type="button" aria-pressed={filter === "all"} onClick={() => chooseFilter("all")} className={chip(filter === "all")}>
          {dict.gallery.all}
        </button>
        {categoryOrder
          .filter((c) => (counts[c] ?? 0) > 0)
          .map((c) => (
            <button key={c} type="button" aria-pressed={filter === c} onClick={() => chooseFilter(c)} className={chip(filter === c)}>
              {dict.categories[c].name}
            </button>
          ))}
      </div>

      <p className="mt-2 text-sm text-mocha" aria-live="polite">
        {visible.length} {dict.gallery.photos}
      </p>

      {visible.length === 0 ? (
        <p className="mt-10 text-mocha">{dict.gallery.empty}</p>
      ) : (
        <ul className="mt-6 columns-2 gap-3 sm:gap-4 lg:columns-3 xl:columns-4">
          {visible.map((item, i) => (
            <li key={item.id} className="mb-3 break-inside-avoid sm:mb-4">
              <button
                type="button"
                aria-label={`${dict.gallery.view}: ${item.caption[lang]}`}
                onClick={(e) => {
                  trigger.current = e.currentTarget;
                  setOpenIndex(i);
                }}
                className="group relative block w-full overflow-hidden rounded-sm bg-chocolate text-left"
              >
                <Image
                  src={item.src}
                  alt={item.alt[lang]}
                  width={item.width}
                  height={item.height}
                  sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, 48vw"
                  className="h-auto w-full transition duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso/85 to-transparent px-3 pb-3 pt-12 text-sm text-ivory sm:px-4 sm:text-base">
                  {item.caption[lang]}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {openIndex !== null && visible[openIndex] && (
        <Lightbox
          items={visible}
          index={openIndex}
          lang={lang}
          dict={dict}
          onClose={close}
          onChange={setOpenIndex}
        />
      )}
    </div>
  );
}
