// ---------------------------------------------------------------------------
// MARSHFIELD SERIES (FINISHED)
// Two free sessions with the Marshfield Area Chamber of Commerce and Industry
// (MACCI), which wrapped on December 8, 2026. Its card in "Past workshops" on
// /workshop links to both of its pages: the Session 2 prompts
// (marshfield-session2.ts) and the Session 1 recap (marshfield-session1.ts).
//
// Plain data only (scripts/test-workshop.ts imports it under tsx).
// ---------------------------------------------------------------------------

import type { AttendeeCardLink, WorkshopSession } from "../workshop";

export const marshfield = {
  title: "AI for Your Business, Without the Overwhelm",
  partner: "Marshfield Area Chamber of Commerce and Industry",
  partnerUrl: "https://www.marshfieldchamber.com",

  // Where the sessions were held, the MACCI office. Only the /workshop schema
  // reads this. Public listings disagree on the street (S or N Central Ave);
  // marshfieldchamber.com's own footer and Contact Us page both say "700 South
  // Central Ave, Marshfield, WI 54449" (checked November 16, 2026).
  venue: {
    name: "Marshfield Area Chamber of Commerce and Industry",
    address: "700 South Central Ave, Marshfield, WI 54449",
  },

  /** This series' card in "Past workshops" on /workshop. */
  archiveCard: {
    label: "Marshfield Area Chamber of Commerce and Industry · Fall 2026",
    text: "Two sessions, with free materials.",
    links: [
      {
        label: "Session 2 prompts",
        to: "/workshop/marshfield/session-2",
        event: "marshfield_session2_click",
      },
      {
        label: "Session 1 recap",
        to: "/workshop/marshfield/session-1",
        event: "marshfield_recap_click",
      },
    ] as AttendeeCardLink[],
  },

  sessions: [
    {
      number: 1,
      slug: "where-your-time-goes",
      title: "Where your time goes",
      start: "2026-11-17T10:30:00-06:00",
      durationMinutes: 90,
    },
    {
      number: 2,
      slug: "how-to-get-it-back",
      title: "How to get it back",
      start: "2026-12-08T10:30:00-06:00",
      durationMinutes: 90,
    },
  ] as WorkshopSession[],
};

export type MarshfieldSeries = typeof marshfield;
