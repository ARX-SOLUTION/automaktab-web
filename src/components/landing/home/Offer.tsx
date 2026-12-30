import type { LandingContent } from "@/content/uz";
import type { Locale } from "@/i18n/config";
import DemoLink from "../DemoLink";
import LeadForm from "./LeadForm";

interface OfferProps {
  content: LandingContent["pricing"];
  demo: string;
  demoAccess: "login" | "oneclick";
  locale: Locale;
}

/** Two steps before buying: the demo now, then two weeks with the visitor's own school. */
export default function Offer({ content, demo, demoAccess, locale }: OfferProps) {
  return (
    <section className="sec sec-next" id="tariflar" aria-labelledby="pricing-heading">
      <div className="wrap">
        <h2 className="h2" id="pricing-heading"><span className="mute">{content.titleMuted}</span> {content.title}</h2>
        <div className="offer">
          <div className="panel panel-demo">
            <div>
              <p className="panel-label">{content.demoStep.label}</p>
              <p className="panel-value">{content.demoStep.value}</p>
              <p className="panel-note">{content.demoStep.note}</p>
              {demoAccess === "login" && <p className="panel-note">{content.demoStep.login}</p>}
            </div>
            <DemoLink locale={locale} place="offer" className="btn btn-white">{demo}</DemoLink>
          </div>
          <div className="panel panel-trial">
            <div>
              <p className="panel-label">{content.trialStep.label}</p>
              <p className="panel-value">{content.trialStep.value}</p>
              <p className="panel-note">{content.trialStep.note}</p>
            </div>
            <LeadForm content={content.form} />
          </div>
        </div>
        <ul className="vows">
          {content.vows.map((vow) => <li key={vow.lead}><b>{vow.lead}</b> {vow.text}</li>)}
        </ul>
      </div>
    </section>
  );
}
