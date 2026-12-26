import type { Metadata } from "next";
import { defaultWedding, findInvite, greetingName, type Wedding } from "./wedding";
import { weekdayOf } from "./date";

// Link previews need absolute URLs. Set NEXT_PUBLIC_SITE_URL to the live address (e.g. https://chanandpia.com);
// on Vercel the production domain is picked up automatically.
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
const abs = (u: string) => new URL(u, siteUrl).toString();
// earlier template defaults that dashboard saves may still hold: they mean "the default preview" now
const LEGACY_IMAGES = new Set(["/og/save-the-date.jpg", "/og/link-preview.jpg"]);

/** The link preview (Messenger, Viber, WhatsApp, Telegram, iMessage…) for the site, or for one guest's personal link. */
export function shareMeta(w: Wedding, to?: string | null): Metadata {
  // the old template default counts as "not chosen", so an earlier dashboard save still gets the new preview
  const chosen = w.meta.image && !LEGACY_IMAGES.has(w.meta.image) ? w.meta.image : "";
  const img = chosen || defaultWedding.meta.image || w.photos.slots.hero.d || w.photos.slots.hero.m;
  const couple = `${w.groom} & ${w.bride}`;
  const invite = findInvite(w, to ?? null);
  const nick = invite ? greetingName(invite) : "";

  // a personal link keeps the question a surprise: it only says there is one, just for them
  const title = invite ? `${nick}, ${couple} have a special question for you` : w.meta.title;
  const description = invite
    ? `We’re getting married on ${weekdayOf(w)}, ${w.dateLabel}! Open your personal invitation from ${couple}.`
    : w.meta.description;
  const alt = `${couple} — wedding invitation · ${weekdayOf(w)}, ${w.dateLabel}${w.ceremony.time ? `, ${w.ceremony.time}` : ""} · ${w.ceremony.name}`;
  const type = img?.endsWith(".png") ? "image/png" : img?.endsWith(".webp") ? "image/webp" : "image/jpeg";
  // the built-in picture's real size; any other picture is declared at the usual 1200×630
  const own = img === defaultWedding.meta.image;
  const [width, height] = own ? [defaultWedding.meta.imageWidth, defaultWedding.meta.imageHeight] : [1200, 630];
  const images = img ? [{ url: abs(img), secureUrl: abs(img), width, height, alt, type }] : [];

  return {
    title, description,
    // personal links: no og:url / canonical (Next would strip the ?to=, and Messenger would then fetch the plain
    // site's preview instead); apps use the shared link itself. They're also kept out of search engines.
    robots: invite ? { index: false, follow: false } : null,
    alternates: { canonical: invite ? null : "/" },
    openGraph: { type: "website", ...(invite ? {} : { url: abs("/") }), siteName: `${couple} · Wedding`, locale: "en_PH", title, description, images },
    twitter: { card: "summary_large_image", title, description, images: img ? [{ url: abs(img), alt }] : [] },
  };
}

/** schema.org Event for search engines: the ceremony, with the reception venue as a second location (one place when they match). */
export function eventJsonLd(w: Wedding) {
  const couple = `${w.groom} & ${w.bride}`;
  const place = (v: { name: string; address: string; mapUrl?: string }) => ({ "@type": "Place", name: v.name, address: v.address, ...(v.mapUrl ? { hasMap: v.mapUrl } : {}) });
  const sameVenue = w.ceremony.name.trim() === w.reception.name.trim();
  const img = (w.meta.image && !LEGACY_IMAGES.has(w.meta.image) ? w.meta.image : defaultWedding.meta.image) || w.photos.slots.hero.d || w.photos.slots.hero.m;
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: `The Wedding of ${couple}`,
    description: w.meta.description,
    startDate: w.dateISO,
    ...(w.endISO ? { endDate: w.endISO } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: sameVenue ? place(w.ceremony) : [place(w.ceremony), place(w.reception)],
    isAccessibleForFree: true,
    inLanguage: "en",
    image: img ? [abs(img)] : undefined,
    url: abs("/"),
    organizer: { "@type": "Person", name: `${w.groomFull || w.groom} & ${w.brideFull || w.bride}`, url: abs("/") },
  };
}
