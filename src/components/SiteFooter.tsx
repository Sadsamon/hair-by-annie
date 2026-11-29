import Link from "next/link";
import { business } from "@/content/site";
import type { Dictionary } from "@/content/dictionaries/fr";
import type { Locale } from "@/lib/locales";

type Props = { lang: Locale; dict: Dictionary };

const footerLinks = [
  { key: "services", path: "/services" },
  { key: "gallery", path: "/gallery" },
  { key: "shop", path: "/shop" },
  { key: "about", path: "/about" },
  { key: "contact", path: "/contact" },
  { key: "bookingStatus", path: "/booking-status" },
] as const;

export default function SiteFooter({ lang, dict }: Props) {
  const { contact, social } = business;
  const placeholder = dict.footer.toConfirm;
  const socials = [
    social.instagram && { name: "Instagram", ...social.instagram },
    social.tiktok && { name: "TikTok", ...social.tiktok },
    social.facebook && { name: "Facebook", ...social.facebook },
  ].filter(Boolean) as { name: string; handle: string; url: string }[];

  return (
    <footer className="bg-espresso text-ivory">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <p className="font-serif text-2xl">{business.name}</p>
          <p className="mt-2 text-sm text-champagne">{business.tagline}</p>
          <p className="mt-4 text-sm text-ivory/70">{dict.hero.eyebrow}</p>
        </div>

        <nav aria-label={dict.a11y.footerNav}>
          <p className="text-sm font-semibold uppercase tracking-widest text-champagne">
            {dict.footer.explore}
          </p>
          <ul className="mt-4 space-y-1">
            {footerLinks.map((item) => (
              <li key={item.key}>
                <Link
                  href={`/${lang}${item.path}`}
                  className="flex min-h-11 items-center text-ivory/85 hover:text-champagne"
                >
                  {dict.nav[item.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-champagne">
            {dict.footer.contact}
          </p>
          <dl className="mt-4 space-y-2 text-sm text-ivory/85">
            <div>
              <dt className="inline text-ivory/60">{dict.footer.phone}: </dt>
              <dd className="inline">
                {contact.phone ? (
                  <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="hover:text-champagne">
                    {contact.phone}
                  </a>
                ) : (
                  placeholder
                )}
              </dd>
            </div>
            <div>
              <dt className="inline text-ivory/60">{dict.footer.email}: </dt>
              <dd className="inline">
                {contact.email ? (
                  <a href={`mailto:${contact.email}`} className="break-all hover:text-champagne">
                    {contact.email}
                  </a>
                ) : (
                  placeholder
                )}
              </dd>
            </div>
            <div>
              <dt className="inline text-ivory/60">{dict.footer.address}: </dt>
              <dd className="inline">{contact.address ? contact.address[lang] : placeholder}</dd>
            </div>
            <div>
              <dt className="inline text-ivory/60">{dict.footer.hours}: </dt>
              <dd className="inline">{contact.hours ?? placeholder}</dd>
            </div>
          </dl>

          <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-champagne">
            {dict.footer.follow}
          </p>
          <ul className="mt-2 flex flex-wrap gap-x-5">
            {socials.map((s) => (
              <li key={s.name}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-11 items-center text-ivory/85 hover:text-champagne"
                >
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-champagne/20 px-4 py-5 text-center text-xs text-ivory/60">
        © {new Date().getFullYear()} {business.name}. {dict.footer.rights}
      </div>
    </footer>
  );
}
