"use client";

import { usePathname } from "next/navigation";
import { switchLocalePath, preserveLocaleSuffix } from "@/lib/locale-metadata";
import type { Locale } from "@/i18n/config";

const LANGUAGES = [["uz", "O‘zbekcha"], ["ru", "Русский"], ["en", "English"]] as const;

export default function FooterLocaleSwitch({
  locale,
  availableLocales,
}: {
  locale: Locale | string;
  availableLocales?: readonly Locale[];
}) {
  const pathname = usePathname() || (locale === "uz" ? "/" : `/${locale}`);
  return (
    <div className="footer-languages">
      {LANGUAGES.map(([code, name]) => (
        <a
          key={code}
          onClick={preserveLocaleSuffix}
          onAuxClick={preserveLocaleSuffix}
          href={switchLocalePath(pathname, code, availableLocales)}
          aria-label={`${code.toUpperCase()} (${name})`}
          aria-current={locale === code ? "page" : undefined}
        >
          {code.toUpperCase()}
        </a>
      ))}
    </div>
  );
}
