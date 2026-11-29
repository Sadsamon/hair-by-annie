import { business } from "@/content/site";

type Props = { className?: string };

const icons = {
  Instagram: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  TikTok: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.6 3h-2.8v11.4a2.4 2.4 0 1 1-2.4-2.4c.2 0 .4 0 .6.1V9.2a5.2 5.2 0 1 0 4.6 5.2V9a6.3 6.3 0 0 0 3.7 1.2V7.4A3.9 3.9 0 0 1 16.6 3Z" />
    </svg>
  ),
  Facebook: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M14 8.5V7c0-.8.2-1.2 1.3-1.2H17V3h-2.6C11.7 3 10.5 4.5 10.5 6.9v1.6H8V12h2.5v9H14v-9h2.6l.4-3.5H14Z" />
    </svg>
  ),
  WhatsApp: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 20l1.2-4.1A8 8 0 1 1 8.2 19L4 20Z" strokeLinejoin="round" />
      <path d="M9.2 8.8c.3 2.6 2.3 4.6 5 5.2l1-1.2-1.7-.9-.7.6a4 4 0 0 1-1.8-1.8l.6-.7-.9-1.7-1.5.5Z" fill="currentColor" stroke="none" />
    </svg>
  ),
};

export function socialLinks() {
  const { social, contact } = business;
  const list: { name: keyof typeof icons; label: string; url: string }[] = [];
  if (social.instagram) list.push({ name: "Instagram", label: `Instagram ${social.instagram.handle}`, url: social.instagram.url });
  if (social.tiktok) list.push({ name: "TikTok", label: `TikTok ${social.tiktok.handle}`, url: social.tiktok.url });
  if (social.facebook) list.push({ name: "Facebook", label: "Facebook Hair by Annie", url: social.facebook.url });
  if (contact.whatsappUrl) list.push({ name: "WhatsApp", label: "WhatsApp", url: contact.whatsappUrl });
  return list;
}

export default function SocialIcons({ className = "" }: Props) {
  return (
    <ul className={`flex flex-wrap gap-3 ${className}`}>
      {socialLinks().map((s) => (
        <li key={s.name}>
          <a
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={s.label}
            title={s.label}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-champagne/70 text-champagne transition hover:bg-champagne hover:text-espresso [&>svg]:h-6 [&>svg]:w-6"
          >
            {icons[s.name]}
          </a>
        </li>
      ))}
    </ul>
  );
}
