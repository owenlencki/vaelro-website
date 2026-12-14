import { Link } from "react-router-dom";
import SplitText from "../../ui/SplitText";
import { marshfieldSession1 } from "../../../data/workshops/marshfield-session1";
import { BOOKING_URL } from "../../../lib/booking";
import { trackEvent } from "../../../lib/analytics";

const cardClasses =
  "flex flex-col rounded-2xl border border-ink-700 bg-ink-950/40 p-6 md:p-8";
/** flex-1, so the two buttons line up when one line of text runs longer. */
const textClasses = "flex-1 text-lead text-cream-100/90";
/** Dark text on the orange, so the label clears 4.5:1. */
const buttonClasses =
  "mt-5 flex min-h-14 items-center justify-center rounded-full bg-orange-500 px-4 py-3 text-center text-lg leading-tight font-bold text-ink-950 transition-colors duration-200 hover:bg-orange-400 sm:self-start sm:px-8";

/**
 * I: the sign-off, on the dark band. The series is finished, so it points to
 * the Session 2 prompts and the free follow-up call, and ends with the address
 * to write to.
 */
export default function ThankYou() {
  const { thankYou } = marshfieldSession1;

  return (
    <section
      id="thank-you"
      className="relative overflow-hidden bg-ink-900 bg-noise py-14 md:py-24"
      aria-labelledby="thank-you-heading"
    >
      <div className="container-site relative">
        <h2
          id="thank-you-heading"
          className="max-w-3xl font-serif text-title font-bold text-cream-100"
        >
          <SplitText text={thankYou.heading} />
        </h2>

        <div className="mt-10 grid gap-5 md:mt-14 md:grid-cols-2 md:gap-6">
          <div className={cardClasses}>
            <p className={textClasses}>{thankYou.session2.text}</p>
            <Link to={thankYou.session2.to} className={buttonClasses}>
              {thankYou.session2.label}
            </Link>
          </div>

          <div className={cardClasses}>
            <p className={textClasses}>{thankYou.booking.text}</p>
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent("booking_click", { location: "marshfield_session1" })
              }
              className={buttonClasses}
            >
              {thankYou.booking.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>

        <a
          href={`mailto:${thankYou.email}?subject=${encodeURIComponent(thankYou.emailSubject)}`}
          className="nav-link mt-6 inline-flex min-h-11 items-center font-semibold text-orange-300 hover:text-orange-200"
        >
          {thankYou.email}
        </a>
      </div>
    </section>
  );
}
