import SessionHeader from "../components/workshop/session1/SessionHeader";
import { PromptCard } from "../components/workshop/session1/TryThis";
import SplitText from "../components/ui/SplitText";
import { marshfieldSession2 } from "../data/workshops/marshfield-session2";
import type { PromptSet } from "../data/workshops/marshfield-session2";
import { people } from "../data/workshop";
import { BOOKING_URL } from "../lib/booking";
import { trackEvent } from "../lib/analytics";
import Seo from "../seo/Seo";

const COPY_EVENT = "marshfield_session2_prompt_copy";

const cardShadow =
  "shadow-[0_1px_2px_rgba(26,26,26,0.04),0_12px_32px_rgba(26,26,26,0.06)]";

/**
 * Every free prompt from Marshfield Session 2 (December 8), in place of the
 * printed handouts. The QR code on slides 4 and 5 opens it. Built for a phone
 * at a table: three steps up top, the two rules, jump links, then each set of
 * prompts with a full-width Copy button. Nobody in the room is named.
 */
export default function MarshfieldSession2Page() {
  const page = marshfieldSession2;
  const sets: PromptSet[] = [page.voice, ...page.sets];

  return (
    <>
      <Seo
        title={page.meta.title}
        description={page.meta.description}
        path={page.path}
        robots="noindex, follow"
        socialTitle={page.header.title}
        image={{ url: page.meta.ogImage, alt: page.header.title }}
      />

      <SessionHeader
        page={{
          header: page.header,
          photo: people.owen.photo[0],
          backLink: page.backLink,
        }}
      />

      {/* How it works, the two rules, and where to jump. */}
      <section aria-labelledby="how-heading" className="bg-cream-100 pb-12 md:pb-16">
        <div className="container-site">
          <h2
            id="how-heading"
            className="font-mono text-xs tracking-[0.2em] text-orange-700 uppercase md:text-sm"
          >
            {page.howTo.eyebrow}
          </h2>
          <ol className="mt-5 grid gap-3 md:grid-cols-3 md:gap-5">
            {page.howTo.steps.map((step, i) => (
              <li
                key={step.title}
                className={`flex gap-4 rounded-2xl bg-cream-50 p-5 ${cardShadow}`}
              >
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-500 font-bold text-ink-950"
                >
                  {i + 1}
                </span>
                <div>
                  <p className="font-serif text-xl font-bold text-ink-900">{step.title}</p>
                  <p className="mt-1 leading-relaxed text-ink-600">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-6 rounded-2xl border border-orange-200 bg-orange-50 p-5 md:p-6">
            <h3 className="font-serif text-xl font-bold text-ink-900">{page.setup.heading}</h3>
            <ol className="mt-3 list-decimal space-y-2 pl-5 leading-relaxed text-ink-700 marker:font-bold marker:text-orange-700">
              {page.setup.rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ol>
            <details className="group mt-4">
              <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-ink-900 underline decoration-orange-500 underline-offset-4">
                {page.setup.toggle}
              </summary>
              <dl className="mt-3 space-y-3">
                {page.setup.apps.map((app) => (
                  <div key={app.name}>
                    <dt className="font-bold text-ink-900">{app.name}</dt>
                    <dd className="leading-relaxed text-ink-600">{app.path}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-sm text-ink-600">{page.setup.footnote}</p>
            </details>
          </div>

          <nav aria-label="Jump to a set of prompts" className="mt-8">
            <p className="font-semibold text-ink-900">Jump to:</p>
            <ul className="mt-3 flex flex-wrap gap-2.5">
              {sets.map((set) => (
                <li key={set.id}>
                  <a
                    href={`#${set.id}`}
                    className="inline-flex min-h-11 items-center rounded-full border border-cream-400 bg-cream-50 px-4 font-semibold text-ink-900 transition-colors duration-200 hover:border-orange-500 hover:text-orange-700"
                  >
                    {set.short}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      {sets.map((set, i) => (
        <section
          key={set.id}
          id={set.id}
          aria-labelledby={`${set.id}-heading`}
          className={`scroll-mt-24 py-14 md:py-20 ${i % 2 === 0 ? "bg-cream-200" : "bg-cream-100"}`}
        >
          <div className="container-site">
            <p className="mb-3 font-mono text-xs tracking-[0.2em] text-orange-700 uppercase md:text-sm">
              {set.eyebrow}
            </p>
            <h2
              id={`${set.id}-heading`}
              className="max-w-3xl font-serif text-title font-bold text-ink-900"
            >
              <SplitText text={set.heading} />
            </h2>
            <p className="mt-4 max-w-3xl text-lead leading-relaxed text-ink-600">{set.intro}</p>
            <p className="mt-4 max-w-3xl text-ink-700">
              <span className="font-bold text-ink-900">Before you paste: </span>
              {set.beforeYouPaste}
            </p>

            <ul className="mt-8 grid gap-5 md:mt-10 lg:grid-cols-3 lg:gap-6">
              {set.prompts.map((item) => (
                <PromptCard key={item.id} item={item} as="h3" copyEvent={COPY_EVENT} />
              ))}
            </ul>
          </div>
        </section>
      ))}

      <section aria-labelledby="closing-heading" className="bg-ink-900 py-14 md:py-20">
        <div className="container-site">
          <p className="font-mono text-xs tracking-[0.2em] text-orange-300 uppercase md:text-sm">
            {page.closing.eyebrow}
          </p>
          <h2
            id="closing-heading"
            className="mt-3 max-w-2xl font-serif text-title font-bold text-cream-50"
          >
            {page.closing.heading}
          </h2>
          <p className="mt-4 max-w-2xl text-lead leading-relaxed text-cream-100/85">
            {page.closing.body}
          </p>
          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("marshfield_session2_book_click")}
            className="mt-8 inline-flex min-h-14 w-full items-center justify-center rounded-full bg-orange-500 px-8 text-lg font-bold text-ink-950 transition-colors duration-200 hover:bg-orange-400 sm:w-auto"
          >
            {page.closing.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <p className="mt-6 text-cream-100/85">
            Questions? Email{" "}
            <a
              href="mailto:hello@vaelro.co"
              className="font-semibold text-cream-50 underline decoration-orange-400 underline-offset-4"
            >
              hello@vaelro.co
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
}
