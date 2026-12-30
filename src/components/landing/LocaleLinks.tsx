"use client";

import type { MouseEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { preserveLocaleSuffix, switchLocalePath } from "@/lib/locale-metadata";
import type { Locale } from "@/i18n/config";

const LANGUAGES = [["uz", "O‘zbekcha"], ["ru", "Русский"], ["en", "English"]] as const;

interface LocaleLinksProps {
  locale: Locale;
  availableLocales?: readonly Locale[];
}

/**
 * The three language links. A plain click swaps the page in place and leaves the scroll where it is;
 * with a modifier key, or without JavaScript, they work as ordinary links.
 */
export default function LocaleLinks({ locale, availableLocales }: LocaleLinksProps) {
  const router = useRouter();
  const pathname = usePathname() || (locale === "uz" ? "/" : `/${locale}`);

  function changeLocale(event: MouseEvent<HTMLAnchorElement>) {
    preserveLocaleSuffix(event);
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    router.push(event.currentTarget.href, { scroll: false });
  }

  return LANGUAGES.map(([code, name]) => (
    <a
      key={code}
      href={switchLocalePath(pathname, code, availableLocales)}
      onClick={changeLocale}
      onAuxClick={preserveLocaleSuffix}
      aria-label={`${code.toUpperCase()} (${name})`}
      aria-current={locale === code ? "page" : undefined}
    >
      {code.toUpperCase()}
    </a>
  ));
}
