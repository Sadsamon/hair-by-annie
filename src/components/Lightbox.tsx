"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import type { GalleryItem } from "@/content/gallery";
import type { Dictionary } from "@/content/dictionaries/fr";
import type { Locale } from "@/lib/locales";

type Props = {
  items: GalleryItem[];
  index: number;
  lang: Locale;
  dict: Dictionary;
  onClose: () => void;
  onChange: (index: number) => void;
};

export default function Lightbox({ items, index, lang, dict, onClose, onChange }: Props) {
  const item = items[index];
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const startX = useRef<number | null>(null);
  const count = items.length;

  const prev = useCallback(() => onChange((index - 1 + count) % count), [index, count, onChange]);
  const next = useCallback(() => onChange((index + 1) % count), [index, count, onChange]);

  // Keyboard: Escape closes, arrows move, Tab stays inside the viewer.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, prev, next]);

  // Lock page scrolling while the viewer is open, and focus the close button.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  if (!item) return null;

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={item.caption[lang]}
      className="fixed inset-0 z-[60] flex flex-col bg-espresso/95 text-ivory backdrop-blur-sm"
    >
      <div className="flex h-16 shrink-0 items-center justify-between px-4 sm:px-6">
        <p className="text-sm text-ivory/70" aria-live="polite">
          {index + 1} / {count}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={dict.gallery.close}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-champagne/50 hover:bg-champagne hover:text-espresso"
        >
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div
        className="relative min-h-0 flex-1 touch-pan-y"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        onPointerDown={(e) => {
          startX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (startX.current === null) return;
          const dx = e.clientX - startX.current;
          startX.current = null;
          if (Math.abs(dx) > 60) (dx < 0 ? next : prev)();
        }}
      >
        <Image
          key={item.id}
          src={item.src}
          alt={item.alt[lang]}
          fill
          sizes="100vw"
          className="pointer-events-none object-contain"
          priority
        />
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label={dict.gallery.prev}
              className="absolute left-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-espresso/70 ring-1 ring-champagne/50 hover:bg-champagne hover:text-espresso sm:left-5"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M12 4l-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={dict.gallery.next}
              className="absolute right-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-espresso/70 ring-1 ring-champagne/50 hover:bg-champagne hover:text-espresso sm:right-5"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M8 4l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </>
        )}
      </div>

      <div className="flex shrink-0 flex-col items-center gap-3 px-4 pb-6 pt-4 text-center sm:flex-row sm:justify-between sm:px-8 sm:text-left">
        <p className="font-serif text-lg sm:text-xl">{item.caption[lang]}</p>
        <Link
          href={`/${lang}/book?style=${item.id}`}
          className="inline-flex h-12 items-center rounded-full bg-champagne px-7 font-semibold text-espresso transition hover:bg-sand"
        >
          {dict.gallery.wantStyle}
        </Link>
      </div>
    </div>
  );
}
