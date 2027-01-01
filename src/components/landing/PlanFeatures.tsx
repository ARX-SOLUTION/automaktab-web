import Link from "next/link";
import { getSeoPagePath } from "@/config/seo-pages";
import { PLAN_FEATURES } from "@/content/plan-features";
import type { Locale } from "@/i18n/config";
import AssistantChat from "./AssistantChat";
import "./plans.css";

/** What a school gets for the price: the sections of the CRM, then the assistant and other extras. */
export default function PlanFeatures({ locale }: { locale: Locale }) {
  const { included, extras } = PLAN_FEATURES[locale];

  return (
    <>
      <section className="plan-included" aria-labelledby="included-title">
        <h2 id="included-title">{included.title}</h2>
        <div>
          {included.groups.map((group) => (
            <div key={group.name}>
              <h3>{group.name}</h3>
              <ul>
                {group.items.map(({ name, page }) => (
                  <li key={name}>{page ? <Link href={getSeoPagePath(page, locale)}>{name}</Link> : name}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="plan-extras" aria-labelledby="extras-title">
        <h2 id="extras-title">{extras.title}</h2>
        <AssistantChat {...extras.ai} />
        <ul>
          {extras.items.map(({ name, note, page }) => (
            <li key={name}>
              <h3>{page ? <Link href={getSeoPagePath(page, locale)}>{name}</Link> : name}</h3>
              <p>{note}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
