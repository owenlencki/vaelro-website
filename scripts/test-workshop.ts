// ---------------------------------------------------------------------------
// test-workshop.ts
// Checks the approved copy, links and page rules for /workshop, the Marshfield
// Session 1 recap, the Session 2 prompts, and the Waupaca pages: first in the
// data files, then in the pages as the site renders them.
//
// Both series are finished, so nothing may read as upcoming. The pages are
// rendered as if it were December 1, 2026, a week before the last session:
// copy that is only hidden by date would show up, and fail, here.
//
// Run:  npm run test:workshop
//
// TZ is forced to Asia/Tokyo first: session times must come out in Central
// time regardless of where this process sits.
// ---------------------------------------------------------------------------

process.env.TZ = "Asia/Tokyo";

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { pastSeries, workshopsPage } from "../src/data/workshops";
import { marshfield } from "../src/data/workshops/marshfield";
import { marshfieldSession2 } from "../src/data/workshops/marshfield-session2";
import { marshfieldSession1 } from "../src/data/workshops/marshfield-session1";
import { waupaca } from "../src/data/workshops/waupaca";
import { session1 } from "../src/data/session1";
import { session2 } from "../src/data/session2";
import {
  CATCH_IT_ONCE_COPY_URL,
  ONE_LOG_COPY_URL,
  TALL_PINES_COPY_URL,
  freePrompts,
  session3,
} from "../src/data/session3";
import { BOOKING_URL } from "../src/lib/booking";
import {
  buildWorkshopSchema,
  buildWorkshopsPageSchema,
  getSessionEnd,
  isSession3Anchor,
} from "../src/lib/workshop";

let failures = 0;

function check(name: string, fn: () => void) {
  try {
    fn();
    console.log(`  ok    ${name}`);
  } catch (error) {
    failures += 1;
    console.log(`  FAIL  ${name}`);
    console.log(`        ${(error as Error).message.split("\n")[0]}`);
  }
}

/** Every string anywhere in a data object, for exact-copy checks. */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

const netlifyToml = readFileSync(new URL("../netlify.toml", import.meta.url), "utf8");

/** Copy that would mean a session is still to come, or open for sign-up. */
const STILL_TO_COME =
  /next up|next session|see you there|registration|what happens next|session \d is\b|november 20\b/i;

// ---------------------------------------------------------------------------
console.log("\nThe two finished series");
check("/workshop lists Marshfield first, then Waupaca", () => {
  assert.deepEqual(pastSeries, [marshfield, waupaca]);
});
check("Marshfield's two sessions, as they ran", () => {
  assert.deepEqual(
    marshfield.sessions.map((s) => [s.number, s.title, s.start, s.durationMinutes]),
    [
      [1, "Where your time goes", "2026-11-17T10:30:00-06:00", 90],
      [2, "How to get it back", "2026-12-08T10:30:00-06:00", 90],
    ],
  );
});
check("every start's offset is America/Chicago's on that date", () => {
  for (const s of pastSeries.flatMap((series) => series.sessions)) {
    const zone = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago",
      timeZoneName: "longOffset",
    })
      .formatToParts(new Date(s.start))
      .find((part) => part.type === "timeZoneName")?.value;
    assert.equal(zone?.replace("GMT", ""), s.start.slice(-6), s.start);
  }
});
check("end times are noon, Central", () => {
  assert.deepEqual(marshfield.sessions.map(getSessionEnd), [
    "2026-11-17T12:00:00-06:00",
    "2026-12-08T12:00:00-06:00",
  ]);
});

// ---------------------------------------------------------------------------
console.log("\n/workshop schema: the two finished series");
{
  const schema = buildWorkshopsPageSchema(workshopsPage.meta, pastSeries) as Record<string, any>;
  check("the page at its canonical URL, about both series with their real dates", () => {
    assert.equal(schema["@type"], "WebPage");
    assert.equal(schema.url, "https://vaelro.co/workshop");
    assert.deepEqual(
      schema.about.map((s: any) => [s["@type"], s.startDate, s.endDate]),
      [
        ["EventSeries", "2026-11-17T10:30:00-06:00", "2026-12-08T12:00:00-06:00"],
        ["EventSeries", "2026-09-25T08:00:00-05:00", "2026-11-06T09:00:00-06:00"],
      ],
    );
  });
  check("Marshfield at the MACCI office, hosted with MACCI", () => {
    const [series] = schema.about;
    assert.deepEqual(series.location.address, {
      "@type": "PostalAddress",
      streetAddress: "700 South Central Ave",
      addressLocality: "Marshfield",
      addressRegion: "WI",
      postalCode: "54449",
      addressCountry: "US",
    });
    assert.equal(series.organizer[1].name, "Marshfield Area Chamber of Commerce and Industry");
    assert.equal(series.organizer[1].url, "https://www.marshfieldchamber.com");
  });
  check("Waupaca exactly as its own page describes it", () => {
    assert.deepEqual(schema.about[1], buildWorkshopSchema(waupaca).about);
  });
  check("nothing reads as an open invitation: no status, Offer, or capacity", () => {
    const text = JSON.stringify(schema);
    assert.ok(!/EventScheduled|eventStatus|offers|maximumAttendeeCapacity|isAccessibleForFree/.test(text), text);
  });
}

// ---------------------------------------------------------------------------
console.log("\n/workshop copy");
check("search title and description cover every workshop and fit the snippet", () => {
  const { title, description, canonical } = workshopsPage.meta;
  assert.equal(title, "AI Workshops for Local Business Owners | Vaelro");
  assert.ok(title.length < 60, `title is ${title.length}`);
  assert.equal(
    description,
    "Plain-English AI workshops for local business owners, run with the local chamber. Free prompts and materials from our Waupaca and Marshfield series.",
  );
  assert.ok(description.length >= 120 && description.length <= 158, `description is ${description.length}`);
  assert.equal(canonical, "https://vaelro.co/workshop");
});
check("the social preview", () => {
  assert.equal(workshopsPage.meta.ogTitle, "AI for Your Business, Without the Overwhelm");
  assert.equal(
    workshopsPage.meta.ogDescription,
    "Plain-English AI workshops for local business owners, run with the local chamber. First we find where your week goes. Then we bring back a free fix for each problem the room named.",
  );
});
check("the top section", () => {
  assert.deepEqual(workshopsPage.hero, {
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
  });
});
check("past workshops: the Marshfield card, and the Waupaca card as it was", () => {
  assert.equal(workshopsPage.pastWorkshops.heading, "Past workshops");
  const { label, text, links } = marshfield.archiveCard;
  assert.equal(label, "Marshfield Area Chamber of Commerce and Industry · Fall 2026");
  assert.equal(text, "Two sessions, with free materials.");
  assert.deepEqual(
    links.map((l) => [l.label, l.to]),
    [
      ["Session 2 prompts", "/workshop/marshfield/session-2"],
      ["Session 1 recap", "/workshop/marshfield/session-1"],
    ],
  );
  assert.deepEqual(waupaca.archiveCard, {
    label: "Waupaca Area Chamber of Commerce · Fall 2026 · Three sessions",
    linkLabel: "Everything from the series, free to copy",
  });
});
check("Owen only, with Marshfield in the past tense", () => {
  const { eyebrow, speaker } = workshopsPage.leader;
  assert.equal(eyebrow, "Who leads the workshops");
  assert.equal(speaker.id, "owen");
  assert.equal(
    speaker.bio,
    "Owen leads client relationships and builds Vaelro's websites and applications. He grew up in a Waupaca business family and studies marketing at UW-Stevens Point. He led both Marshfield sessions.",
  );
  assert.ok(!/Liam|Casey/.test(JSON.stringify(workshopsPage)), "Liam or Casey on /workshop");
});
check("the follow-up call card", () => {
  assert.deepEqual(workshopsPage.attendeeCard, {
    heading: "Were you at one of the workshops?",
    booking: {
      text: "Everything from both series is yours to use. Want the built version of something you saw? Book a free follow-up call.",
      label: "Pick a time",
    },
  });
});
check("the closing line", () => {
  assert.equal(
    `${workshopsPage.closing.heading} ${workshopsPage.closing.body}`,
    "Questions? Email hello@vaelro.co.",
  );
});

// ---------------------------------------------------------------------------
console.log("\nMarshfield Session 1 recap copy, as written on the slides");
{
  const leaves = new Set(strings(marshfieldSession1));
  const expected = [
    // A
    "A fast, confident intern.",
    "Sounds just as sure when it's guessing.",
    "Great first drafts. Never the final draft.",
    "Always check its work.",
    "Context is king. Tell it more, get more.",
    "It aims to please. Ask it to argue the other side.",
    // B
    "Same question, same tool, three tries.",
    "Who won the last five Super Bowls?",
    "Same answer. Every single time.",
    "Who wins next year?",
    "Try 1: Rams.",
    "Try 2: Bills.",
    "Try 3: \"Rams, Bills, Ravens or Seahawks.\"",
    "Three different picks. It never said it was guessing.",
    "The more open the question, the more you need to check the answer.",
    // C
    "30 minutes to 30 seconds.",
    "A first draft in 30 seconds, not 30 minutes.",
    "Turn a 1-star review into a calm, professional reply.",
    "A posting that sounds like your business, not a template.",
    "A week of captions in ten minutes.",
    "Paste a contract or policy, get plain English back.",
    "Draft the email you keep meaning to send.",
    // D
    "AI drafts. You decide.",
    "Helping build tools, fast.",
    "Your customers' trust.",
    "Most of what we build doesn't run on AI at all. AI helps us build it fast.",
    // E
    "Two minutes of setup.",
    "Never paste a customer's name, phone number, address or card number into a free AI tool.",
    "Turn off \"Improve the model for everyone.\"",
    "Turn off \"Help improve our AI models.\"",
    "Turn off \"Keep Activity.\"",
    "The new app has no switch. Microsoft says chats aren't used to train its core models.",
    "Setting names as of November 2026. Apps rename these, so look for the one about improving or training the model.",
    // F
    "Learning to ask is the whole skill.",
    "Most people try it once, get a bad answer, and quit. The bad answer was the question.",
    "Help me learn how to use you.",
    "It will interview you about your business, then teach itself to you. Works in every tool.",
    // G
    "Five habits that fix most bad answers.",
    "Let it interview you once. Paste that summary at the top of every chat.",
    "\"For my crew\" and \"for a first-time customer\" get different drafts.",
    "Two or three emails you've sent. It will start to sound like you.",
    "\"Shorter.\" \"Warmer.\" \"Less salesy.\"",
    "\"One text.\" \"Three bullets.\" \"Under a page.\"",
    // H
    "One prompt to try this week",
    "Before you write anything, ask me questions one at a time until you have what you need. Then give me a draft.",
    "Paste it at the end of any request, in any tool.",
    // I
    "Thank you for coming.",
    "Session 2 ran on Tuesday, December 8, and the series is finished. Every prompt from it is on one page, each with a Copy button.",
    "Want the built version of something you saw? Book a free follow-up call.",
  ];
  check(`all ${expected.length} lines are on the page, word for word`, () => {
    const missing = expected.filter((line) => !leaves.has(line));
    assert.deepEqual(missing, []);
  });
  check("the five habits are in order", () => {
    assert.deepEqual(
      marshfieldSession1.habits.items.map((h) => h.title),
      [
        "Tell it about your business first.",
        "Say who it's for.",
        "Paste your own writing.",
        "Ask for a short draft, then react.",
        "Say the length and the shape.",
      ],
    );
  });
  check("both Marshfield session pages are noindex at the edge too", () => {
    for (const n of [1, 2]) {
      assert.match(
        netlifyToml,
        new RegExp(`for = "/workshop/marshfield/session-${n}"\\s*\\[headers\\.values\\]\\s*X-Robots-Tag = "noindex"`),
      );
    }
  });
}

// ---------------------------------------------------------------------------
console.log("\nPage rules for /workshop and the recap");
{
  const workshopCopy = JSON.stringify([workshopsPage, pastSeries.map((s) => s.archiveCard)]);
  const recapCopy = JSON.stringify(marshfieldSession1);
  const copy = workshopCopy + recapCopy;
  check("no em dashes or en dashes", () => {
    assert.ok(!/[\u2014\u2013]/.test(copy), "a dash in the copy");
  });
  check("nothing about sessions still to come", () => {
    assert.equal(copy.match(STILL_TO_COME)?.[0], undefined);
    assert.ok(!/upcoming/i.test(copy), "upcoming");
  });
  check("nothing about Tall Pines, Part 3, or the Waupaca sessions on the recap", () => {
    assert.ok(!/Tall Pines|Part\s*3|Session 3|November 6/i.test(recapCopy));
  });
  check("no prices, retainers, or sign-up language", () => {
    assert.ok(!/\$\d/.test(copy), "a price");
    assert.ok(!/retainer/i.test(copy), "retainer");
    assert.ok(!/sign.?up|register|registration|rsvp/i.test(copy), "sign-up language");
  });
  check("one soft offer per page: the free follow-up call, and nothing else to book", () => {
    for (const text of [workshopCopy, recapCopy]) {
      assert.equal(text.match(/follow-up call/g)?.length, 1);
      assert.equal(text.match(/\bbook\b/gi)?.length, 1);
      assert.ok(!/consult|gameplan|book a call|hire us/i.test(text));
    }
  });
  check("no email address but hello@vaelro.co, and no app, script or token links", () => {
    const emails = copy.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) ?? [];
    assert.deepEqual([...new Set(emails)], ["hello@vaelro.co"]);
    assert.ok(!/workers\.dev|script\.google|googleusercontent|\/exec\b|\/macros\/|token/i.test(copy));
  });
  check("uploads are over: /upload and its case variants go to /workshop", () => {
    for (const from of ["/upload", "/Upload", "/UPLOAD"]) {
      assert.ok(
        netlifyToml.includes(`from = "${from}"\n  to = "/workshop"\n  status = 302\n  force = true`),
        from,
      );
    }
    assert.ok(!netlifyToml.includes("vaelro-packet-upload"), "the upload form in netlify.toml");
  });
}

// ---------------------------------------------------------------------------
console.log("\nMarshfield Session 2 prompts at /workshop/marshfield/session-2");
{
  const text = JSON.stringify(marshfieldSession2);
  check("noindex canonical on its own path", () => {
    assert.equal(marshfieldSession2.meta.canonical, `https://vaelro.co${marshfieldSession2.path}`);
  });
  check("names no one in the room and no business", () => {
    assert.ok(!/Marsha|Sierra|Jonathan|Becky|Distinctly|Vaver|MACCI|Marshfield Area/i.test(text));
  });
  check("no prices, no em dashes", () => {
    assert.ok(!/\$\d|price|retainer/i.test(text));
    assert.ok(!text.includes("\u2014"));
  });
  check("every prompt has a unique id", () => {
    const ids = [marshfieldSession2.voice, ...marshfieldSession2.sets].flatMap((s) => s.prompts.map((p) => p.id));
    assert.equal(new Set(ids).size, ids.length);
  });
}

// ---------------------------------------------------------------------------
console.log("\nThe Waupaca archive at /workshop/waupaca");
check("its own canonical, a Waupaca title, indexable", () => {
  assert.equal(waupaca.path, "/workshop/waupaca");
  assert.equal(waupaca.meta.canonical, "https://vaelro.co/workshop/waupaca");
  assert.equal(waupaca.meta.title, "Waupaca AI Workshops: Free Templates and Prompts | Vaelro");
  assert.ok(waupaca.meta.title.length < 60, `title is ${waupaca.meta.title.length}`);
  const n = waupaca.meta.description.length;
  assert.ok(n >= 120 && n <= 158, `description is ${n}`);
  assert.equal(waupaca.meta.ogTitle, waupaca.hero.heading);
});
check("the new eyebrow over the unchanged top section", () => {
  assert.equal(waupaca.hero.eyebrow, "Fall 2026 · Waupaca Area Chamber of Commerce");
  assert.equal(waupaca.hero.heading, "The workshop series is a wrap.");
  assert.equal(
    waupaca.hero.body,
    "Thank you to everyone who came out to the Waupaca Area Chamber AI workshops this fall, and to the Waupaca Area Chamber of Commerce for the room, the coffee and the invitation. Everything we promised is below, free to copy and use in your own business. Questions about any of it? Email us at hello@vaelro.co.",
  );
});
check("the bottom line", () => {
  assert.equal(
    `${waupaca.closing.heading} ${waupaca.closing.body}`,
    "Questions about anything from the series? Email hello@vaelro.co.",
  );
});
check("the Session 1 and 2 card still links both session pages", () => {
  assert.equal(waupaca.attendeeCard.heading, "Were you at Session 1 or Session 2?");
  assert.deepEqual(
    waupaca.attendeeCard.links.map((l) => [l.label, l.to]),
    [
      ["Session 1 prompts and homework", "/workshop/session-1"],
      ["Session 2 free prompts and resources", "/workshop/session-2"],
    ],
  );
});
check("old /workshop links into the Session 3 block forward to the archive", () => {
  // Every id Session3.tsx renders, from the data it renders them from.
  const ids = [
    "session-3",
    "free-versions",
    ...session3.freeVersions.fixes.map((f) => f.id),
    "tall-pines",
    "free-prompts",
    ...freePrompts.groups.map((g) => `prompts-${g.id}`),
    ...freePrompts.prompts.map((p) => `prompt-${p.id}`),
    "downloads",
  ];
  assert.deepEqual(ids.filter((id) => !isSession3Anchor(`#${id}`)), []);
  // The /workshop page's own anchors stay put.
  for (const own of ["#leader", "#past-workshops", "#attendee-card-heading", ""]) {
    assert.ok(!isSession3Anchor(own), own);
  }
});
check("both session pages link back to the archive, not to /workshop", () => {
  assert.equal(session1.backLink.to, "/workshop/waupaca");
  assert.equal(session2.backLink.to, "/workshop/waupaca");
  assert.equal(session2.resources.session1Link.to, "/workshop/session-1");
});
check("both session pages sign off with a thank you and the way to the materials", () => {
  for (const { footer } of [session1, session2]) {
    assert.equal(footer.eyebrow, "Thank you for coming");
    assert.equal(footer.line, "Session 3 ran on Friday, November 6, and the series is finished.");
    assert.deepEqual(footer.materials, {
      text: "Everything from the series is on one page.",
      label: "Waupaca materials",
      to: "/workshop/waupaca",
    });
  }
});
check("nothing about sessions still to come on either session page", () => {
  assert.equal(JSON.stringify([session1, session2]).match(STILL_TO_COME)?.[0], undefined);
});
check("the Tall Pines build", () => {
  const t = session3.tallPines;
  assert.equal(t.heading, "The Tall Pines build, as-is");
  assert.equal(
    t.intro,
    "This is a copy of the system we demoed on November 6: the sheet, the forms and the scripts behind them, built for Tall Pines Lawn & Landscape, a made-up company. It's here so you can see how it works under the hood.",
  );
  assert.equal(t.notesLabel, "A few honest notes:");
  assert.deepEqual(t.notes, [
    "It won't run on its own. The automatic emails and reminders need to be switched on and pointed at your own accounts, and Google will show a warning the first time you allow the scripts. That's normal for a custom tool.",
    "It's built for a landscaper. Your business will need different questions, columns and messages.",
    "It's provided as-is, with no support. Free to use in your own business. Please don't resell it.",
  ]);
  assert.equal(
    t.closing,
    "If you'd rather have it set up and running for your business, in your own Google account, that's what we do. Email hello@vaelro.co.",
  );
  assert.equal(t.buttonLabel, "Make a copy of the Tall Pines build");
  assert.equal(t.href, TALL_PINES_COPY_URL);
});
check("Make a copy buttons on Catch it once and One log, none on Never drop a follow-up", () => {
  const links = session3.freeVersions.fixes.map((f) => [f.title, f.link?.label, f.link?.href]);
  assert.deepEqual(links, [
    ["Catch it once", "Make a copy", CATCH_IT_ONCE_COPY_URL],
    ["One log, every form", "Make a copy", ONE_LOG_COPY_URL],
    ["Never drop a follow-up", undefined, undefined],
  ]);
});
check("the three Make a copy links are Google /copy links", () => {
  assert.match(CATCH_IT_ONCE_COPY_URL, /^https:\/\/docs\.google\.com\/forms\/d\/[\w-]{25,}\/copy$/);
  assert.match(ONE_LOG_COPY_URL, /^https:\/\/docs\.google\.com\/spreadsheets\/d\/[\w-]{25,}\/copy$/);
  assert.match(TALL_PINES_COPY_URL, /^https:\/\/docs\.google\.com\/spreadsheets\/d\/[\w-]{25,}\/copy$/);
});

console.log("\nThe archive's schema describes the finished series");
{
  const schema = buildWorkshopSchema(waupaca) as {
    "@type": string;
    url: string;
    about: { "@type": string; startDate: string; endDate: string; location: { hasMap?: string } };
  };
  check("one WebPage at the archive's canonical URL", () => {
    assert.equal(schema["@type"], "WebPage");
    assert.equal(schema.url, "https://vaelro.co/workshop/waupaca");
  });
  check("about the series, with its real first and last dates", () => {
    assert.equal(schema.about["@type"], "EventSeries");
    assert.equal(schema.about.startDate, "2026-09-25T08:00:00-05:00");
    assert.equal(schema.about.endDate, "2026-11-06T09:00:00-06:00");
    assert.match(schema.about.location.hasMap ?? "", /^https:\/\//);
  });
  check("nothing reads as an open invitation: no status, Offer, or capacity", () => {
    const text = JSON.stringify(schema);
    assert.ok(!/EventScheduled|eventStatus|offers|maximumAttendeeCapacity|isAccessibleForFree/.test(text), text);
  });
}

console.log("\nWaupaca archive page rules");
{
  const pageCopy = JSON.stringify([waupaca, session3]);
  check("no em dashes", () => {
    assert.ok(!pageCopy.includes("\u2014"), "em dash in the page copy");
  });
  check("no prices, retainers, or sign-up language", () => {
    assert.ok(!/\$\d/.test(pageCopy), "a price");
    assert.ok(!/retainer/i.test(pageCopy), "retainer");
    assert.ok(!/sign.?up|register|registration|rsvp/i.test(pageCopy), "sign-up language");
  });
  check("nothing about sessions still to come", () => {
    assert.ok(!/next session|upcoming|see you there|is closed/i.test(pageCopy), "upcoming-session copy");
  });
  check("no app, script, API or token links, and no email address but hello@vaelro.co", () => {
    assert.ok(
      !/workers\.dev|script\.google|googleusercontent|\/exec\b|\/macros\/|token/i.test(pageCopy),
      "something that must never be on the page",
    );
    const emails = pageCopy.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) ?? [];
    assert.deepEqual([...new Set(emails)], ["hello@vaelro.co"]);
  });
}

// ---------------------------------------------------------------------------
console.log("\nSession 2 page");
check("no upload, summary, deadline, or em dash copy on the Session 2 page", () => {
  const text = JSON.stringify(session2);
  assert.ok(!/upload|summary|October 14|\u2014/i.test(text), "stale copy");
  assert.match(
    text,
    /On November 6 we shared what the room wrote down and showed practical ways to start getting that time back\./,
  );
});
check("no demo, fix, or version promises in the Session 2 copy", () => {
  const PROMISES = /\bdemos?\b|\bfix(es)?\b|done-for-you|do-it-yourself|two (ways|versions)|running on its own|live example/i;
  assert.ok(!PROMISES.test(JSON.stringify(session2)), "session2.ts");
});

// ---------------------------------------------------------------------------
console.log("\nllms.txt");
check("describes both finished series and links the Waupaca archive", () => {
  const llms = readFileSync(new URL("../public/llms.txt", import.meta.url), "utf8");
  assert.match(llms, /\(https:\/\/vaelro\.co\/workshop\): .*Two series ran in fall 2026, with the Waupaca .* and the Marshfield /);
  assert.match(llms, /\(https:\/\/vaelro\.co\/workshop\/waupaca\)/);
  assert.ok(!/\u2014/.test(llms), "em dash in llms.txt");
});

// ---------------------------------------------------------------------------
console.log("\nThe rendered pages, as if it were December 1, 2026");
{
  // The site's own prerender entry, so this is the HTML the build writes.
  // Without externalConditions, Vite hands Node the CommonJS react-router-dom,
  // which has no named exports.
  const vite = await createServer({
    root: fileURLToPath(new URL("..", import.meta.url)),
    appType: "custom",
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    ssr: { resolve: { externalConditions: ["node", "module-sync"] } },
  });
  const { render } = await vite.ssrLoadModule("/src/entry-server.tsx");
  const html: Record<string, string> = {};
  for (const route of [
    "/",
    "/workshop",
    "/workshop/marshfield/session-1",
    "/workshop/marshfield/session-2",
    "/workshop/waupaca",
    "/workshop/session-1",
    "/workshop/session-2",
  ]) {
    const { head, body } = await render(route, Date.parse("2026-12-01T12:00:00-06:00"));
    html[route] = head + body;
  }
  await vite.close();

  const home = html["/"];
  const workshop = html["/workshop"];
  const recap = html["/workshop/marshfield/session-1"];
  const prompts = html["/workshop/marshfield/session-2"];

  /** Where the link or button that starts with this label goes. */
  const hrefOf = (page: string, label: string) =>
    page.match(new RegExp(`<a\\b[^>]*href="([^"]*)"[^>]*>(?:<[^>]+>)*${label}`))?.[1];

  check("the homepage has no Session 2 banner, and the menu no dot", () => {
    assert.ok(!/Session \d/.test(home), "a session on the homepage");
    assert.ok(!/>Workshops<span/.test(home), "a dot beside Workshops");
  });
  check("/workshop has no \"Next up\", and no page calls a session upcoming", () => {
    assert.ok(!workshop.includes("Next up"), "Next up");
    for (const [route, page] of Object.entries(html)) {
      assert.equal(page.match(STILL_TO_COME)?.[0], undefined, route);
    }
  });
  check("the recap has no upload link, and neither does any other page", () => {
    for (const [route, page] of Object.entries(html)) {
      assert.ok(!/vaelro-packet-upload|href="[^"]*\/upload/i.test(page), route);
    }
  });
  check("the Session 2 prompts page still has all five anchors", () => {
    const missing = ["voice", "events", "members", "details", "ask-once"].filter(
      (id) => !prompts.includes(`id="${id}"`),
    );
    assert.deepEqual(missing, []);
  });
  check("no page links to the workshop demos", () => {
    for (const [route, page] of Object.entries(html)) {
      assert.ok(!page.includes("vaelro-workshop-demos"), route);
    }
  });
  check("/workshop puts the past workshops right under the top section", () => {
    const order = ["<h1", 'id="past-workshops"', 'id="leader"', 'id="attendee-card-heading"', 'id="workshop-closing-heading"'];
    const at = order.map((marker) => workshop.indexOf(marker));
    assert.ok(!at.includes(-1), "a section is missing");
    assert.deepEqual(at, [...at].sort((a, b) => a - b));
  });
  check("every button goes where it should", () => {
    assert.equal(hrefOf(workshop, "Ask about a workshop"), "mailto:hello@vaelro.co?subject=A%20workshop%20for%20our%20group");
    assert.equal(hrefOf(workshop, "Session 2 prompts"), "/workshop/marshfield/session-2");
    assert.equal(hrefOf(workshop, "Session 1 recap"), "/workshop/marshfield/session-1");
    assert.equal(hrefOf(workshop, "Pick a time"), BOOKING_URL);
    assert.equal(hrefOf(recap, "Session 2 prompts"), "/workshop/marshfield/session-2");
    assert.equal(hrefOf(recap, "Pick a time"), BOOKING_URL);
    assert.equal(hrefOf(recap, "hello@vaelro.co"), "mailto:hello@vaelro.co?subject=Marshfield%20Session%201");
    assert.equal(hrefOf(html["/workshop/session-1"], "Waupaca materials"), "/workshop/waupaca");
    assert.equal(hrefOf(html["/workshop/session-2"], "Waupaca materials"), "/workshop/waupaca");
    assert.equal(BOOKING_URL, "https://calendar.app.google/3a3NbHPuA1xdUC7v7");
  });
  check("both Marshfield session pages stay noindex, and /workshop does not", () => {
    assert.match(recap, /<meta name="robots" content="noindex/);
    assert.match(prompts, /<meta name="robots" content="noindex/);
    assert.ok(!/<meta name="robots" content="noindex/.test(workshop));
  });
}

console.log(
  failures === 0
    ? "\nAll workshop checks passing.\n"
    : `\n${failures} failing.\n`,
);
process.exit(failures === 0 ? 0 : 1);
