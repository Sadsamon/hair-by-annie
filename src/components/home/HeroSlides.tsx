"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type Slide = { src: string; position: string; positionLg?: string };
type Props = { slides: Slide[]; alt: string };

export default function HeroSlides({ slides, alt }: Props) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return;
    // Visitors who prefer less motion keep the first portrait only.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % slides.length), 6500);
    return () => window.clearInterval(id);
  }, [slides.length]);

  return (
    <>
      {slides.map((s, i) => (
        <Image
          key={s.src}
          src={s.src}
          alt={i === 0 ? alt : ""}
          aria-hidden={i === 0 ? undefined : true}
          fill
          priority={i === 0}
          sizes="(min-width: 1024px) 58vw, 100vw"
          className={`object-cover [object-position:var(--pos)] lg:[object-position:var(--pos-lg)] transition-opacity duration-[1400ms] ease-in-out ${
            i === active ? "opacity-100" : "opacity-0"
          }`}
          style={
            {
              "--pos": s.position,
              "--pos-lg": s.positionLg ?? s.position,
            } as React.CSSProperties
          }
        />
      ))}
    </>
  );
}
