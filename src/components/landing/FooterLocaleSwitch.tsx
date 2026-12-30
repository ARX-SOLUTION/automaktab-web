"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { switchLocalePath, preserveLocaleSuffix } from "@/lib/locale-metadata";
import type { Locale } from "@/i18n/config";

export default function FooterLocaleSwitch({
  locale,
  availableLocales,
}: {
  locale: Locale | string;
  availableLocales?: readonly Locale[];
}) {
  const pathname = usePathname() || (locale === "uz" ? "/" : `/${locale}`);
  return (
    <div className="flex items-center gap-1.5 font-mono text-[13px] font-semibold">
      <a
        onClick={preserveLocaleSuffix}
        onAuxClick={preserveLocaleSuffix}
        href={switchLocalePath(pathname, "uz", availableLocales)}
        aria-label="UZ (O‘zbekcha)"
        className={`px-2.5 py-1 rounded-[6px] transition-colors no-underline ${
          locale === "uz"
            ? "bg-[rgba(255,255,255,0.15)] text-white font-bold"
            : "text-on-dark-3 hover:text-white"
        }`}
      >
        UZ
      </a>
      <a
        onClick={preserveLocaleSuffix}
        onAuxClick={preserveLocaleSuffix}
        href={switchLocalePath(pathname, "ru", availableLocales)}
        aria-label="RU (Русский)"
        className={`px-2.5 py-1 rounded-[6px] transition-colors no-underline ${
          locale === "ru"
            ? "bg-[rgba(255,255,255,0.15)] text-white font-bold"
            : "text-on-dark-3 hover:text-white"
        }`}
      >
        RU
      </a>
      <a
        onClick={preserveLocaleSuffix}
        onAuxClick={preserveLocaleSuffix}
        href={switchLocalePath(pathname, "en", availableLocales)}
        aria-label="EN (English)"
        className={`px-2.5 py-1 rounded-[6px] transition-colors no-underline ${
          locale === "en"
            ? "bg-[rgba(255,255,255,0.15)] text-white font-bold"
            : "text-on-dark-3 hover:text-white"
        }`}
      >
        EN
      </a>
    </div>
  );
}
