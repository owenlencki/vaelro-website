// ---------------------------------------------------------------------------
// MARSHFIELD SESSION 2 PROMPTS DATA
// Single source of truth for /workshop/marshfield/session-2: every free
// prompt from the December 8 session, with a Copy button on each. The QR code
// on slides 4 and 5 opens this page, and each "free version" slide points
// here. It replaces the printed handouts.
//
// Public page, so no attendee or business is named: each set is titled by
// the kind of work it fits. Stays out of search (noindex, plus an
// X-Robots-Tag header in netlify.toml). No prices anywhere.
//
// Plain data only (scripts/test-workshop.ts imports it under tsx).
// ---------------------------------------------------------------------------

import type { PromptItem } from "../session1";

export interface PromptSet {
  id: string;
  /** Short label for the jump links at the top. */
  short: string;
  eyebrow: string;
  heading: string;
  intro: string;
  beforeYouPaste: string;
  prompts: PromptItem[];
}

export const marshfieldSession2 = {
  path: "/workshop/marshfield/session-2",

  meta: {
    title: "Marshfield Session 2: Free AI Prompts | Vaelro",
    description:
      "Every free prompt from Session 2 of the Marshfield AI workshop. Tap Copy, paste it into the AI app you already use, and follow the questions.",
    canonical: "https://vaelro.co/workshop/marshfield/session-2",
    ogImage: "https://vaelro.co/og-image.jpg",
  },

  header: {
    date: "Tuesday, December 8",
    title: "Session 2: Your free prompts",
    speaker: "Tap Copy, paste it into your AI app, press send. That's it.",
  },

  backLink: { label: "All workshops", to: "/workshop" },

  howTo: {
    eyebrow: "How this page works",
    steps: [
      { title: "Tap Copy", text: "Under any prompt. Nothing to type." },
      {
        title: "Open your AI app",
        text: "ChatGPT, Claude, Gemini or Copilot. The free plan is enough.",
      },
      {
        title: "Paste and send",
        text: "It asks you questions. Answer them, typing or talking.",
      },
    ],
  },

  setup: {
    heading: "Before you paste anything: two rules",
    rules: [
      "Never paste a customer's name, phone number, address or payment details. Use a first name or [client] instead.",
      "Turn off the setting that lets the company train its AI on your chats. It takes a minute, once.",
    ],
    toggle: "Where that setting is",
    apps: [
      {
        name: "ChatGPT",
        path: "Settings, then Data controls. Turn off \"Improve the model for everyone.\"",
      },
      {
        name: "Claude",
        path: "Your name, then Settings, then Privacy. Turn off \"Help improve our AI models.\"",
      },
      {
        name: "Gemini",
        path: "Settings & help, then Activity (on the phone: your picture, then Gemini Apps Activity). Turn it off.",
      },
      {
        name: "Copilot",
        path: "The new app has no training switch. Microsoft says your chats are not used to train its core models.",
      },
    ],
    footnote:
      "Screens change. If a step doesn't match what you see, look for the same words.",
  },

  // Everyone did this one in the room, on slides 4 to 6.
  voice: {
    id: "voice",
    short: "Sound like you",
    eyebrow: "Everyone · Start here",
    heading: "Get AI to write like you",
    intro:
      "Three steps. Do step 1 today, right on your phone. Steps 2 and 3 are for whenever you sit down to write.",
    beforeYouPaste:
      "Training setting off. Change any client names before you paste an email.",
    prompts: [
      {
        id: "voice-1",
        name: "Step 1 · Build your guide (today, 5 minutes)",
        why: "It interviews you, then writes a one-page guide to how you write. No emails needed.",
        prompt:
          "Help me make a one-page guide called \"How I write,\" so drafts you write for me sound like me and not like AI. Interview me first. Ask one short question at a time and wait for my answer. Ask about: who I usually write to, how I greet people and sign off, how long my messages run, words and phrases I use a lot, and what bugs me when writing sounds fake. Ask six questions, no more. Then write the guide in plain words, under 250 words, with four parts: 1) Greeting and sign-off, 2) Length and rhythm, 3) Words I use, 4) Never use. Start the Never use list with em dashes, then add ten words or phrases that make writing sound like AI. Don't write anything else for me yet.",
        note:
          "Then copy the guide into a phone note called \"How I write.\" You can answer the questions by tapping the microphone and talking.",
      },
      {
        id: "voice-2",
        name: "Step 2 · Make it sharper (later, at your desk)",
        why: "Real emails you wrote make the guide match you even better.",
        prompt:
          "Here is my \"How I write\" guide: [paste your guide]. Here are three emails or texts I wrote and liked, with names changed: [paste them]. Update the guide so it matches how I really write. Keep it under one page, keep the four parts, and tell me in three lines what you changed.",
        note: "Then replace the old guide in your note with the new one.",
      },
      {
        id: "voice-3",
        name: "Step 3 · Every time you need a draft",
        why: "Your guide first, then what you need. This is the one you'll use every week.",
        prompt:
          "[paste your \"How I write\" guide] Write [what you need, like a reply to a customer asking about dates] for [who it's for]. Here's what it needs to say: [your rough notes]. Write it the way this guide says. Don't add facts that aren't in my notes.",
        note:
          "When it slips, tell it what was wrong (\"too formal,\" \"I'd never say that\"). Then add that fix to your guide.",
      },
    ],
  } satisfies PromptSet,

  sets: [
    {
      id: "events",
      short: "Weddings and events",
      eyebrow: "For planners and event businesses",
      heading: "Get it out of your head",
      intro:
        "For when the whole system lives with you, and your team has to ask you what's next.",
      beforeYouPaste:
        "Training setting off. Change client names to [couple]. Check every name, date and number before it goes out.",
      prompts: [
        {
          id: "events-handoff",
          name: "1 · Hand it off",
          why: "Fixes the part of your checklist only you know how to do.",
          prompt:
            "I run an event planning business. Below are the items on my planning checklist that my team does, or does together with the client: [paste those rows from your checklist]. Interview me about them one item at a time, one question at a time, and wait for each answer. For each item ask: who on my team could own it, what they need to know to do it without asking me, and how we know it is done. After every five items, write what we covered as a one-page handoff for that role. Mark anything only I can do with OWNER. Don't change my wording of the items.",
          note: "Do five items a day. In about two weeks, every item on your side has a name next to it.",
        },
        {
          id: "events-recap",
          name: "2 · Recap check, before it goes to a client",
          why: "Fixes a recap that puts a wrong name or date in front of a client.",
          prompt:
            "Below are a meeting transcript and the recap I plan to send. List every name, date, time, number and promise in the recap. Next to each one, quote the transcript line that backs it up, or write NOT IN TRANSCRIPT. Put the NOT IN TRANSCRIPT items first. Don't rewrite the recap and don't fix anything. Transcript: [paste]. Recap: [paste].",
          note: "Fix every NOT IN TRANSCRIPT line yourself. Whoever sends recaps runs this first.",
        },
        {
          id: "events-nudge",
          name: "3 · A nudge to the client, in your voice",
          why: "Fixes chasing clients for the things they owe you.",
          prompt:
            "[paste your \"How I write\" guide] Write a short, friendly note to [couple] from [planner's first name]. They are [number] weeks out, and these items on their side are still open: [list them]. Under 80 words. Say what's open and by when, and make it easy to reply. Don't add dates or promises I didn't give you. Write it the way this guide says.",
          note: "Read it, change anything, and send it yourself.",
        },
      ],
    },
    {
      id: "members",
      short: "Chambers and members",
      eyebrow: "For chambers, associations and member groups",
      heading: "Log it once. Visit on purpose.",
      intro:
        "For when every group wants the same activity counted in its own format, and the visits happen when someone remembers.",
      beforeYouPaste:
        "Training setting off. Business names are fine. No contact names, phone numbers, email addresses, or anything a member told you in confidence.",
      prompts: [
        {
          id: "members-log",
          name: "1 · One log, built for your reports",
          why: "Fixes counting the same activity for different groups, in different formats.",
          prompt:
            "I work at a chamber of commerce. Every quarter we report our activities to [number] different groups, and each wants a different format. Here is what each group asks for: [paste each group's questions or last quarter's headings, no member details]. Design one activity log we can keep in [Excel or Google Sheets], one row per contact with a member. Give me: 1) the column headers, twelve or fewer, with one made-up example row, 2) the exact formula for every count these groups ask for, and the cell to put it in. Don't ask me to paste our data. Ask me first if anything is unclear.",
          note: "Type the headers into a new sheet today and log every contact there. The formulas do the counting.",
        },
        {
          id: "members-report",
          name: "2 · Each group's report, from the same log",
          why: "Fixes rewriting the same quarter three ways.",
          prompt:
            "Write our quarterly activity report for [group name]. Their format: [paste their headings or questions]. Our counts, taken from our spreadsheet: [paste the numbers]. Our notes on highlights: [paste, business names only]. Use only these facts and numbers, exactly as given. Don't calculate, round or invent. Where their format expects something I didn't give you, write NEED and say what is missing. Plain words, the way we would say it.",
          note: "Run it once per group. Fill every NEED yourself. It never makes up a number.",
        },
        {
          id: "members-visits",
          name: "3 · This week's visits",
          why: "Fixes reaching out at random and scheduling as replies come in.",
          prompt:
            "Our member list is in [Excel or Google Sheets] with these columns: [paste your headers with their letters, like A Business, B Category, C Part of town, D Renewal month, E Last visit]. We want the 15 members to visit this week: [this year's focus] first, then renewals in the next 90 days, then the longest since a visit. Don't ask for our data. Give me: 1) the formula for a Priority column, 2) the steps to sort and filter to the top 15, grouped by part of town, 3) a visit request email under 90 words that offers two time windows and asks them to reply with one. Use [business name] where the name goes.",
          note: "Sort every Monday. Send the 15 emails in one sitting and log each reply in the same sheet.",
        },
      ],
    },
    {
      id: "details",
      short: "Architects and designers",
      eyebrow: "For architects and designers",
      heading: "Draw it once",
      intro:
        "For when the same details get drawn again on every job. Revit already does half of this: keep details as drafting views in one library file, and pull one in with Insert, Insert from File, Insert Views from File. These prompts build the catalog that tells you which view to pull. Nothing here designs for you.",
      beforeYouPaste:
        "Training setting off. No client names or project addresses.",
      prompts: [
        {
          id: "details-catalog",
          name: "1 · A naming pattern and a catalog",
          why: "Fixes details you've drawn before and can't find.",
          prompt:
            "I am an architect designing buildings in Revit. I want a library of the details I draw most, so I can pull one and adjust it instead of drawing each from scratch. Interview me, one question at a time, about the details I repeat: the assemblies, the materials and the conditions. After about 8 questions, give me: 1) a naming pattern for detail views, with five examples, 2) column headers for a catalog in Google Sheets: detail name, category, assembly, materials, code sections, library file and view name, projects used on, last checked, 3) five example rows using made-up details.",
          note: "Type the headers into a Google Sheet. Name the details you already have first, then each new one the day you draw it.",
        },
        {
          id: "details-harvest",
          name: "2 · Harvest after every project",
          why: "Fixes a library that never gets built because the project is over.",
          prompt:
            "Here are the detail view names from a project I just finished: [paste the names, one per line]. Turn each into a row for my catalog with these columns: [paste your headers]. Fill in only what the name tells you. Write ?? in every cell you can't fill from the name. Don't guess code sections or materials. Flag any two details that look like the same condition drawn twice.",
          note: "Get the names from a View List schedule in Revit. Fill the ?? cells yourself. It never guesses a code section.",
        },
        {
          id: "details-find",
          name: "3 · Find before you draw",
          why: "Fixes drawing a detail you already have.",
          prompt:
            "Here is my detail catalog: [paste the rows]. I need a detail for this condition: [describe it in one or two sentences]. List the three closest details in my catalog, the view name for each, and what I would have to change. Use only my catalog. If nothing is close, say so, and suggest a name for the new detail using my naming pattern.",
          note: "Pull the closest one with Insert Views from File and adjust it. Draw a new one? Add its row the same day.",
        },
      ],
    },
    {
      id: "ask-once",
      short: "Ask once",
      eyebrow: "For anyone tired of asking twice",
      heading: "Ask once",
      intro:
        "For when you ask, you wait, and you ask again. Works in any business that hands work to other people.",
      beforeYouPaste:
        "Use the AI tool your organization has approved for work, with training off. First names or roles only. Nothing about the people you serve, ever.",
      prompts: [
        {
          id: "ask-catcher",
          name: "1 · Commitment catcher",
          why: "Fixes leaving a meeting without knowing who owes what by when.",
          prompt:
            "Here are my notes from a meeting: [paste notes, first names or roles only]. List every commitment someone made. Give me a table: who, what they agreed to do, by when, and the words from my notes that show it. If there is no due date, write NO DATE. If it is unclear who owns it, write NO OWNER. Then write one check-in message for each, under 40 words, friendly and direct, that I can send the day before it is due. Don't add commitments that are not in my notes.",
          note: "Send the table to the group right after the meeting. Settle every NO DATE and NO OWNER in that reply.",
        },
        {
          id: "ask-list",
          name: "2 · Your \"waiting on\" list",
          why: "Fixes keeping every open ask in your head.",
          prompt:
            "I keep a \"waiting on\" list in [Excel or Google Sheets] with these columns: A What, B Who, C Asked on, D Due, E Last nudge, F Done. Don't ask for my data. Give me: 1) the exact formula for a Status column that shows OVERDUE, DUE SOON (due within 2 days) or OK, and stays blank when Done is filled in, 2) the steps to turn overdue rows red, 3) the steps to sort so the most urgent row is on top.",
          note: "Open it twice a week. Nudge only what's red, and write the date under Last nudge.",
        },
        {
          id: "ask-clear",
          name: "3 · Ask once, clearly",
          why: "Fixes requests that need a second and third reminder.",
          prompt:
            "Rewrite this request so it only has to be asked once: [paste your request]. It is going to [their role, like a department manager]. Include what I need, the exact day I need it, why that day matters (so I can [what it lets you finish]), what done looks like, and a last line asking them to reply \"got it\" or with the day they can do it. Under 80 words, plain and respectful. Don't add facts I didn't give you. Where you need something from me, write ???.",
          note: "Send it, then add one row to your \"waiting on\" list.",
        },
      ],
    },
  ] satisfies PromptSet[],

  closing: {
    eyebrow: "Want the real version?",
    heading: "Book a free follow-up call.",
    body: "Everything on this page is yours to use for free, starting today. If you want the built version of anything you saw, running on your information with your team, book a free call. We start by looking at what it would save you.",
    label: "Pick a time",
  },
};

export type MarshfieldSession2 = typeof marshfieldSession2;
