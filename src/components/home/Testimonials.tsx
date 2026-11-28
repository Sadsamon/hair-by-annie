import type { Dictionary } from "@/content/dictionaries/fr";

type Props = { dict: Dictionary };

// Placeholders only. Replace with genuine customer reviews once supplied.
export default function Testimonials({ dict }: Props) {
  const t = dict.home.testimonials;
  return (
    <section className="bg-ivory px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <div className="reveal mx-auto max-w-6xl text-center">
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-mocha">{t.eyebrow}</p>
        <h2 className="mt-4 font-serif text-3xl text-espresso sm:text-4xl lg:text-5xl">{t.title}</h2>
        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <li
              key={i}
              className="rounded-sm border border-dashed border-champagne bg-white/60 px-6 py-10"
            >
              <span aria-hidden="true" className="font-serif text-5xl leading-none text-champagne">
                “
              </span>
              <p className="mt-2 font-serif text-xl italic text-mocha">{t.placeholder}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-mocha/80">{t.note}</p>
      </div>
    </section>
  );
}
