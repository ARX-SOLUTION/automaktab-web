"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { switchLocalePath, preserveLocaleSuffix } from "@/lib/locale-metadata";
import type { LandingContent } from "@/content/uz";
import { contentUz } from "@/content/uz";
import { contentRu } from "@/content/ru";
import { contentEn } from "@/content/en";
import type { Locale } from "@/i18n/config";
import DemoLink from "./DemoLink";

const LOGIN_URL = "https://app.automaktab.uz/login";

const LABELS = {
  uz: { home: "automaktab.uz bosh sahifa", nav: "Asosiy menyu", menu: "Menyu", close: "Yopish", sheet: "Navigatsiya", language: "Til" },
  ru: { home: "automaktab.uz: главная страница", nav: "Основная навигация", menu: "Меню", close: "Закрыть", sheet: "Навигация", language: "Язык" },
  en: { home: "automaktab.uz homepage", nav: "Main navigation", menu: "Menu", close: "Close", sheet: "Navigation", language: "Language" },
};

export interface SiteHeaderProps {
  content?: LandingContent["header"];
  locale?: Locale;
  availableLocales?: readonly Locale[];
}

/**
 * Two floating pills on wide screens, one bar below 1024px. On phones the login and the languages move into
 * the menu, so the logo, the demo and the menu fit one row.
 */
export default function SiteHeader({
  locale = "uz",
  availableLocales,
  content = locale === "ru" ? contentRu.header : locale === "en" ? contentEn.header : contentUz.header,
}: SiteHeaderProps) {
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname() || (locale === "uz" ? "/" : `/${locale}`);
  const home = locale === "uz" ? "/" : `/${locale}`;
  const labels = LABELS[locale];
  const navLinks = [
    { href: `${home}#yol`, label: content.nav.capabilities },
    { href: `${home}#tariflar`, label: content.nav.pricing },
    { href: `${home}#savollar`, label: content.nav.faq },
  ];
  const languages = [
    { code: "uz", href: switchLocalePath(pathname, "uz", availableLocales), label: "O‘zbekcha" },
    { code: "ru", href: switchLocalePath(pathname, "ru", availableLocales), label: "Русский" },
    { code: "en", href: switchLocalePath(pathname, "en", availableLocales), label: "English" },
  ].map((language) => (
    <a
      key={language.code}
      href={language.href}
      onClick={preserveLocaleSuffix}
      onAuxClick={preserveLocaleSuffix}
      aria-label={`${language.code.toUpperCase()} (${language.label})`}
      aria-current={locale === language.code ? "page" : undefined}
    >
      {language.code.toUpperCase()}
    </a>
  ));

  useEffect(() => {
    const element = header.current;
    if (!element) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    let frame = 0;
    const update = () => {
      frame = 0;
      element.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const closeMenu = () => {
      if (menu.current) menu.current.open = false;
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    wide.addEventListener("change", closeMenu);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      wide.removeEventListener("change", closeMenu);
    };
  }, []);

  /** While the menu covers the page, the page behind it cannot take focus. */
  function coverPage(isOpen: boolean) {
    for (const part of document.querySelectorAll<HTMLElement>("main, .site-footer")) part.inert = isOpen;
  }

  return (
    <header ref={header} className="site-header">
      <div className="site-header-pill site-header-main">
        <a href={home} className="site-header-brand" aria-label={labels.home}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG gains nothing from the optimiser */}
          <img src="/images/logo-lockup.svg" alt="" width={155} height={28} />
        </a>
        <nav className="site-header-nav" aria-label={labels.nav}>
          {navLinks.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
        </nav>
      </div>

      <div className="site-header-pill site-header-actions">
        <div className="site-header-languages" role="group" aria-label={labels.language}>{languages}</div>
        <a href={LOGIN_URL} className="site-header-login">{content.login}</a>
        <DemoLink locale={locale} place="header" className="site-header-demo" aria-label={content.demo}>
          <span className="site-header-demo-full">{content.demo}</span>
          <span className="site-header-demo-short" aria-hidden="true">{content.demoShort}</span>
        </DemoLink>
        <details
          ref={menu}
          className="site-header-menu"
          onToggle={(event) => coverPage(event.currentTarget.open)}
          onKeyDown={(event) => {
            if (event.key !== "Escape") return;
            event.currentTarget.open = false;
            event.currentTarget.querySelector("summary")?.focus();
          }}
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) event.currentTarget.open = false;
          }}
        >
          <summary>
            <span className="site-header-menu-open">{labels.menu}</span>
            <span className="site-header-menu-close">{labels.close}</span>
          </summary>
          <nav aria-label={labels.sheet}>
            {navLinks.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
            <a href={LOGIN_URL}>{content.login}</a>
            <DemoLink locale={locale} place="header_menu">{content.demo}</DemoLink>
            <div className="site-header-menu-languages" role="group" aria-label={labels.language}>{languages}</div>
          </nav>
        </details>
      </div>
    </header>
  );
}
