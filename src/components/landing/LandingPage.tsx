import type { Locale } from "@/i18n/config";
import { contentUz, type LandingContent } from "@/content/uz";
import { contentRu } from "@/content/ru";
import { contentEn } from "@/content/en";
import { homeFaq, type Plans } from "@/content/plan-prices";
import { getLandingConfig } from "@/config/landing-config";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import PageMotion from "./PageMotion";
import Hero from "./home/Hero";
import Questions from "./home/Questions";
import MoneyStage from "./home/MoneyStage";
import Offer from "./home/Offer";
import Faq from "./home/Faq";
import "./home/home.css";

const CONTENT: Record<Locale, LandingContent> = { uz: contentUz, ru: contentRu, en: contentEn };

/** The home page. Its order follows the owner: my day, my questions, how it works, try it, doubts. */
export default function LandingPage({ locale = "uz", plans = null }: { locale?: Locale; plans?: Plans | null }) {
  const content = CONTENT[locale];
  const { demo } = content.header;

  return (
    <div className="landing-site landing-home" key={locale}>
      <SiteHeader content={content.header} locale={locale} />
      <PageMotion>
        <Hero content={content.hero} records={content.records} demo={demo} locale={locale} />
        <Questions content={content.questions} records={content.records} demo={demo} locale={locale} />
        <MoneyStage content={content.stage} records={content.records} />
        <Offer content={content.pricing} demo={demo} demoAccess={getLandingConfig().demoAccess} locale={locale} />
        <Faq content={homeFaq(content.faq, plans, locale)} />
      </PageMotion>
      <SiteFooter content={content.footer} locale={locale} />
    </div>
  );
}
