export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

// Search engines are told to ignore the site until this is set to "true"
// in the hosting settings, so the demonstration never appears in search results.
export const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
