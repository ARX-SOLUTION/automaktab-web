import React from "react";
import LocaleLinks from "./LocaleLinks";
import Link from "next/link";
import type { LandingContent } from "@/content/uz";
import { contentUz } from "@/content/uz";
import { contentRu } from "@/content/ru";
import { contentEn } from "@/content/en";
import { isLocale, type Locale } from "@/i18n/config";
import { SEO_DETAIL_PAGE_IDS, SEO_RELATED_PAGE_IDS, SEO_LEGAL_PAGE_IDS, SEO_PAGES, getSeoPagePath } from "@/config/seo-pages";

export interface SiteFooterProps {
  content?: LandingContent["footer"];
  locale?: Locale | string;
  availableLocales?: readonly Locale[];
}

export default function SiteFooter({
  locale = "uz",
  availableLocales,
  content = locale === "ru" ? contentRu.footer : locale === "en" ? contentEn.footer : contentUz.footer,
}: SiteFooterProps) {
  const home = locale === "uz" ? "/" : `/${locale}`;
  const pageLocale = isLocale(locale) ? locale : "uz";

  return (
    <footer className="site-footer">
      <div className="landing-container">
        <a href={home} className="footer-brand">
          {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG gains nothing from the optimiser */}
          <img src="/images/logo-lockup.svg" alt="automaktab.uz" width={155} height={28} />
          <span>{content.tagline}</span>
        </a>
      <div className="footer-grid">
        <div className="footer-navigation">
          <nav aria-label={content.tagline} className="footer-links">
            <h3>automaktab.uz</h3>
            <Link href={`${home === "/" ? "" : home}/blog`}>{pageLocale === "ru" ? "Блог" : "Blog"}</Link>
            {content.links.map((link) => (
              <a key={link.label} href={link.href.startsWith("#") ? `${home}${link.href}` : link.href}>{link.label}</a>
            ))}
          </nav>
          <nav aria-label={pageLocale === "ru" ? "Возможности" : pageLocale === "en" ? "Features" : "Imkoniyatlar"} className="footer-links">
            <h3>{pageLocale === "ru" ? "Возможности" : pageLocale === "en" ? "Features" : "Imkoniyatlar"}</h3>
            {[...SEO_RELATED_PAGE_IDS, ...SEO_DETAIL_PAGE_IDS].map((id) => (
              <Link key={id} href={getSeoPagePath(id, pageLocale)}>{SEO_PAGES[id][pageLocale].eyebrow}</Link>
            ))}
          </nav>
          <nav aria-label={pageLocale === "ru" ? "Условия" : pageLocale === "en" ? "Terms" : "Shartlar"} className="footer-links">
            <h3>{pageLocale === "ru" ? "Условия" : pageLocale === "en" ? "Terms" : "Shartlar"}</h3>
            {SEO_LEGAL_PAGE_IDS.map((id) => (
              <Link key={id} href={getSeoPagePath(id, pageLocale)}>{SEO_PAGES[id][pageLocale].eyebrow}</Link>
            ))}
          </nav>
        </div>

        <div className="footer-languages">
          <LocaleLinks locale={pageLocale} availableLocales={availableLocales} />
        </div>
      </div>

      {/* Copyright */}
      {content.copyright && (
        <div className="footer-copyright">
          <p>
            {content.copyright}
          </p>
        </div>
      )}
      </div>
    </footer>
  );
}
