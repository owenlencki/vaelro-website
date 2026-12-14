// ---------------------------------------------------------------------------
// WORKSHOP HELPERS
// Pure functions over the series files in src/data/workshops/. Kept out of the
// data files so those stay plain data and can be imported under tsx.
// ---------------------------------------------------------------------------

import type { WorkshopSession } from "../data/workshop";

/**
 * End of a session as an ISO string carrying the same offset as its start, for
 * schema.org endDate.
 */
export function getSessionEnd(session: WorkshopSession): string {
  const match = session.start.match(/([+-])(\d{2}):(\d{2})$/);
  const offsetMinutes = match
    ? (match[1] === "-" ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3]))
    : 0;
  const endMs = Date.parse(session.start) + session.durationMinutes * 60_000;
  const wallClock = new Date(endMs + offsetMinutes * 60_000)
    .toISOString()
    .slice(0, 19);
  return `${wallClock}${match ? match[0] : "Z"}`;
}

// --- Deep links -----------------------------------------------------------

/**
 * Anchors in the Session 3 block of the Waupaca archive (/workshop/waupaca):
 * the block itself, its sections, the three fixes, and the prompts. Links to
 * them were shared while that page was /workshop, so /workshop forwards them
 * to the archive, and ScrollManager in App.tsx keeps looking for the target
 * while the lazy page loads. scripts/test-workshop.ts checks that this covers
 * every id the block renders.
 */
const SESSION3_ANCHOR =
  /^#(session-3|free-versions|catch-it-once|one-log|never-drop-a-follow-up|tall-pines|free-prompts|prompts?-[\w-]+|downloads)$/;

export function isSession3Anchor(hash: string): boolean {
  return SESSION3_ANCHOR.test(hash);
}

// --- Structured data ------------------------------------------------------

const VAELRO_ORGANIZATION = {
  "@type": "Organization",
  name: "Vaelro",
  url: "https://vaelro.co",
};

interface PageMeta {
  canonical: string;
  description: string;
  ogTitle: string;
  ogImage: string;
}

function webPageNode(meta: PageMeta): Record<string, unknown> {
  return {
    "@type": "WebPage",
    "@id": `${meta.canonical}#webpage`,
    url: meta.canonical,
    name: meta.ogTitle,
    description: meta.description,
    inLanguage: "en-US",
    image: meta.ogImage,
    isPartOf: { "@id": "https://vaelro.co/#website" },
    publisher: { "@id": "https://vaelro.co/#business" },
  };
}

interface FinishedSeries {
  title: string;
  partner: string;
  partnerUrl: string;
  /** address is one display string: "407 School St, Waupaca, WI 54981". */
  venue: { name: string; address: string; mapUrl?: string };
  sessions: WorkshopSession[];
}

/**
 * A finished series, with its real dates. It is over, so nothing here may read
 * as an open invitation: no Event with a status, no Offer, no capacity.
 */
function eventSeriesNode(series: FinishedSeries): Record<string, unknown> {
  // The parts of venue.address are their own fields here.
  const [street, locality] = series.venue.address
    .split(",")
    .map((part) => part.trim());
  const postalCode = series.venue.address.match(/\b\d{5}\b/)?.[0] ?? "";
  const first = series.sessions[0];
  const last = series.sessions[series.sessions.length - 1];

  return {
    "@type": "EventSeries",
    name: series.title,
    startDate: first.start,
    endDate: getSessionEnd(last),
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: series.venue.name,
      ...(series.venue.mapUrl ? { hasMap: series.venue.mapUrl } : {}),
      address: {
        "@type": "PostalAddress",
        ...(street ? { streetAddress: street } : {}),
        addressLocality: locality,
        addressRegion: "WI",
        ...(postalCode ? { postalCode } : {}),
        addressCountry: "US",
      },
    },
    organizer: [
      VAELRO_ORGANIZATION,
      { "@type": "Organization", name: series.partner, url: series.partnerUrl },
    ],
  };
}

/**
 * schema.org JSON-LD for a finished series' archive page (/workshop/waupaca),
 * prerendered, so crawlers read it without running JavaScript: the page, and
 * the series it is about.
 */
export function buildWorkshopSchema(
  data: FinishedSeries & { meta: PageMeta },
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    ...webPageNode(data.meta),
    about: eventSeriesNode(data),
  };
}

/** The same for /workshop, which is about every finished series it lists. */
export function buildWorkshopsPageSchema(
  meta: PageMeta,
  series: FinishedSeries[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    ...webPageNode(meta),
    about: series.map(eventSeriesNode),
  };
}
