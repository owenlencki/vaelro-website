import { Link } from "react-router-dom";
import type { AttendeeCardLink } from "../../data/workshop";
import { trackEvent } from "../../lib/analytics";

/** A series with its own archive page. The whole card is one link to it. */
interface ArchivedSeries {
  /** The archive page, e.g. "/workshop/waupaca". */
  path: string;
  archiveCard: { label: string; linkLabel: string };
}

/** A series without one. Its card links to each of its pages. */
interface ListedSeries {
  archiveCard: { label: string; text: string; links: AttendeeCardLink[] };
}

interface PastWorkshopsProps {
  heading: string;
  series: Array<ArchivedSeries | ListedSeries>;
}

const cardClasses =
  "flex h-full flex-col rounded-2xl bg-cream-50 p-5 md:p-7 shadow-[0_1px_2px_rgba(26,26,26,0.04),0_12px_32px_rgba(26,26,26,0.06)]";
const labelClasses =
  "font-mono text-sm leading-relaxed tracking-[0.08em] text-orange-700 uppercase";
const textClasses =
  "mt-3 font-serif text-xl leading-snug font-bold text-balance text-ink-900 md:text-2xl";
const underlineClasses =
  "underline decoration-orange-500/50 underline-offset-4 transition-colors duration-200 group-hover:decoration-orange-500";

function Arrow({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={`${className} transition-transform duration-200 group-hover:translate-x-0.5`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 8h10" />
      <path d="m9 4 4 4-4 4" />
    </svg>
  );
}

/** One card per finished series, newest first. */
export default function PastWorkshops({ heading, series }: PastWorkshopsProps) {
  return (
    <section
      id="past-workshops"
      aria-labelledby="past-workshops-heading"
      className="bg-cream-100 py-10 md:py-14"
    >
      <div className="container-site">
        <h2
          id="past-workshops-heading"
          className="font-serif text-heading font-bold text-ink-900"
        >
          {heading}
        </h2>

        <ul className="mt-6 grid gap-5 md:grid-cols-2 md:gap-6">
          {series.map((item) => (
            <li key={item.archiveCard.label}>
              {"path" in item ? (
                <Link
                  to={item.path}
                  className={`group transition-transform duration-200 hover:-translate-y-0.5 ${cardClasses}`}
                >
                  <p className={labelClasses}>{item.archiveCard.label}</p>
                  <p className={textClasses}>
                    <span className={underlineClasses}>
                      {item.archiveCard.linkLabel}
                    </span>
                    {/* Inline, so it follows the last word when the label wraps. */}
                    <Arrow className="ml-2 inline-block h-4 w-4 align-[-0.1em]" />
                  </p>
                </Link>
              ) : (
                <div className={cardClasses}>
                  <p className={labelClasses}>{item.archiveCard.label}</p>
                  <p className={textClasses}>{item.archiveCard.text}</p>
                  <ul className="mt-3 flex flex-col sm:flex-row sm:flex-wrap sm:gap-x-8">
                    {item.archiveCard.links.map(({ label, to, event }) => (
                      <li key={to}>
                        <Link
                          to={to}
                          onClick={event ? () => trackEvent(event) : undefined}
                          className="group inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink-900"
                        >
                          <span className={underlineClasses}>{label}</span>
                          <Arrow className="h-3.5 w-3.5 shrink-0" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
