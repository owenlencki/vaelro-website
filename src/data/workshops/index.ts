// ---------------------------------------------------------------------------
// THE /workshop PAGE
// /workshop is the page for every Chamber series. This file holds its copy and
// the list of finished series. scripts/test-workshop.ts checks both.
//
// No series is running, so the page has no session list. The version that had
// one, with live statuses, the Home banner and the nav dot, is in git at
// e188f2e. Start from it when the next series is announced.
//
// Plain data only (scripts/test-workshop.ts imports it under tsx).
// ---------------------------------------------------------------------------

import { people } from "../workshop";
import { marshfield } from "./marshfield";
import { waupaca } from "./waupaca";

/** Finished series, newest first: the cards in "Past workshops" and the page's schema. */
export const pastSeries = [marshfield, waupaca];

export const workshopsPage = {
  meta: {
    // Search snippet: title under 60 characters, description 120 to 158.
    title: "AI Workshops for Local Business Owners | Vaelro",
    description:
      "Plain-English AI workshops for local business owners, run with the local chamber. Free prompts and materials from our Waupaca and Marshfield series.",
    ogTitle: "AI for Your Business, Without the Overwhelm",
    ogDescription:
      "Plain-English AI workshops for local business owners, run with the local chamber. First we find where your week goes. Then we bring back a free fix for each problem the room named.",
    canonical: "https://vaelro.co/workshop",
    // The site's own OG image until a workshop-specific card exists.
    ogImage: "https://vaelro.co/og-image.jpg",
  },

  hero: {
    eyebrow: "AI Workshops · Central Wisconsin",
    heading: "AI for Your Business, Without the Overwhelm",
    body: [
      "Plain-English AI workshops for local business owners, run with the local chamber. First we find where your week goes. Then we bring back a free fix for each problem the room named, and show what a built version looks like.",
      "This fall we ran two series, with the Waupaca Area Chamber of Commerce and the Marshfield Area Chamber of Commerce and Industry.",
    ],
    ask: {
      text: "Want one for your chamber or group?",
      label: "Ask about a workshop",
      href: "mailto:hello@vaelro.co?subject=A%20workshop%20for%20our%20group",
    },
  },

  pastWorkshops: {
    heading: "Past workshops",
  },

  leader: {
    eyebrow: "Who leads the workshops",
    speaker: {
      ...people.owen,
      bio: "Owen leads client relationships and builds Vaelro's websites and applications. He grew up in a Waupaca business family and studies marketing at UW-Stevens Point. He led both Marshfield sessions.",
    },
  },

  /** For the people who were in the room. The button opens the booking page. */
  attendeeCard: {
    heading: "Were you at one of the workshops?",
    booking: {
      text: "Everything from both series is yours to use. Want the built version of something you saw? Book a free follow-up call.",
      label: "Pick a time",
    },
  },

  // The page's last card. The email address is the link.
  closing: {
    heading: "Questions?",
    body: "Email hello@vaelro.co.",
  },
};
