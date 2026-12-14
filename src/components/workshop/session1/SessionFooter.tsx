import { Link } from "react-router-dom";
import SplitText from "../../ui/SplitText";
import Reveal from "../../ui/Reveal";
import { session1 } from "../../../data/session1";

interface FooterCopy {
  eyebrow: string;
  line: string;
  /** A line and a button to the series' page, where the materials are. */
  materials: { text: string; label: string; to: string };
  email: string;
  /** Subject line of the email the address opens. */
  emailSubject?: string;
}

/**
 * The page's sign-off, now the series is finished: a thank you, the way to
 * the materials, and the address to write to. The site footer below it
 * carries everything else. It reads Session 1's copy unless a later session's
 * page hands it its own.
 */
export default function SessionFooter({
  footer = session1.footer,
}: {
  footer?: FooterCopy;
}) {
  const subject = footer.emailSubject ?? "Workshop Session 1";

  return (
    <section
      className="bg-cream-100 pb-16 md:pb-24"
      aria-labelledby="session-footer-heading"
    >
      <div className="container-site">
        <div className="relative overflow-hidden rounded-2xl bg-ink-900 bg-noise px-6 py-12 text-center md:px-12 md:py-16">
          <div
            className="pointer-events-none absolute top-1/2 left-1/2 h-[320px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-500/10 blur-[120px]"
            aria-hidden="true"
          />

          <div className="relative">
            <p className="font-mono text-xs tracking-[0.2em] text-orange-400 uppercase md:text-sm">
              {footer.eyebrow}
            </p>
            <h2
              id="session-footer-heading"
              className="mx-auto mt-4 max-w-2xl font-serif text-title font-bold text-cream-100"
            >
              <SplitText text={footer.line} />
            </h2>

            <Reveal delay={0.25}>
              <p className="mt-5 text-lead text-cream-100/80">
                {footer.materials.text}
              </p>
              {/* Dark text on the orange, so the label clears 4.5:1. */}
              <Link
                to={footer.materials.to}
                className="mt-5 inline-flex min-h-14 items-center justify-center rounded-full bg-orange-500 px-8 py-3 text-lg leading-tight font-bold text-ink-950 transition-colors duration-200 hover:bg-orange-400"
              >
                {footer.materials.label}
              </Link>
              <p className="mt-4">
                <a
                  href={`mailto:${footer.email}?subject=${encodeURIComponent(subject)}`}
                  className="nav-link inline-flex min-h-11 items-center font-semibold text-orange-300 hover:text-orange-200"
                >
                  {footer.email}
                </a>
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
