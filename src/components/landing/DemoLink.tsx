"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { buildDemoUrl, track } from "@/lib/analytics";

const DEMO_URL = "https://app.automaktab.uz/login?demo=1";

/** Link to the demo. Home page links name their place, so the visit can be traced back to it. */
export default function DemoLink({
  locale,
  place,
  children,
  ...props
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  locale: Locale;
  place?: string;
  children: ReactNode;
}) {
  return (
    <a
      {...props}
      href={place ? buildDemoUrl(place) : DEMO_URL}
      onClick={(event) => {
        props.onClick?.(event);
        if (!event.defaultPrevented) track("cta_demo_click", { locale, location: place ?? "supporting_page" });
      }}
    >
      {children}
    </a>
  );
}
