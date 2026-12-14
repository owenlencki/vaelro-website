import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Seo from "../seo/Seo";
import WorkshopHero from "../components/workshop/WorkshopHero";
import PastWorkshops from "../components/workshop/PastWorkshops";
import SeriesLeader from "../components/workshop/SeriesLeader";
import AttendeeCard from "../components/workshop/AttendeeCard";
import ClosingCta from "../components/workshop/ClosingCta";
import { pastSeries, workshopsPage } from "../data/workshops";
import { waupaca } from "../data/workshops/waupaca";
import { buildWorkshopsPageSchema, isSession3Anchor } from "../lib/workshop";

const page = workshopsPage;
const SCHEMA = buildWorkshopsPageSchema(page.meta, pastSeries);

/**
 * The Workshops tab: every Chamber series, on one page. The URL is printed on
 * the table cards and the Waupaca prompt card, so it stays /workshop, and the
 * finished series sit right under the hero for the people who come looking for
 * their materials. Then who leads the workshops, a free follow-up call for
 * people who were in the room, and an email address for questions.
 */
export default function WorkshopPage() {
  // Links into the Session 3 block (#session-3, #prompt-3, #tall-pines...)
  // were shared while the Waupaca page was /workshop. Send them to the same
  // spot on /workshop/waupaca instead of the top of this page.
  const { hash } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (isSession3Anchor(hash)) {
      navigate({ pathname: waupaca.path, hash }, { replace: true });
    }
  }, [hash, navigate]);

  return (
    <>
      <Seo
        title={page.meta.title}
        description={page.meta.description}
        path={new URL(page.meta.canonical).pathname}
        schema={SCHEMA}
        socialTitle={page.meta.ogTitle}
        socialDescription={page.meta.ogDescription}
        image={{ url: page.meta.ogImage, alt: page.meta.ogTitle }}
      />

      <WorkshopHero
        eyebrow={page.hero.eyebrow}
        heading={page.hero.heading}
        body={page.hero.body}
        ask={page.hero.ask}
      />
      <PastWorkshops heading={page.pastWorkshops.heading} series={pastSeries} />
      <SeriesLeader
        eyebrow={page.leader.eyebrow}
        speaker={page.leader.speaker}
      />
      <AttendeeCard card={page.attendeeCard} />
      <ClosingCta closing={page.closing} />
    </>
  );
}
