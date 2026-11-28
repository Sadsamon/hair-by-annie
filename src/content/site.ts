// Editable business details. A value of null means "not confirmed yet":
// the website then shows a clearly labelled placeholder instead of inventing one.
export const business = {
  name: "Hair by Annie",
  tagline: "Where Beauty Meets Talent.",
  contact: {
    phone: null as string | null,
    email: null as string | null,
    address: null as string | null,
    hours: null as string | null,
    whatsappUrl: null as string | null,
  },
  social: {
    instagram: {
      handle: "hairbyanniiie",
      url: "https://www.instagram.com/hairbyanniiie",
    } as { handle: string; url: string } | null,
    tiktok: {
      handle: "@im.annie99",
      url: "https://www.tiktok.com/@im.annie99",
    } as { handle: string; url: string } | null,
    // Add the Facebook page address once it is confirmed from the QR code.
    facebook: null as { handle: string; url: string } | null,
  },
};
