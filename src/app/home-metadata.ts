import type { Metadata, Viewport } from "next";
import { SUPPORTED_LOCALES, type Locale } from "@/i18n/config";
import {
  buildLocaleAlternates,
  buildOpenGraphImageUrl,
} from "@/lib/locale-metadata";

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  colorScheme: "light",
};

const OG_LOCALE: Record<Locale, string> = {
  uz: "uz_UZ",
  ru: "ru_RU",
  en: "en_US",
};

const SEO_METADATA: Record<
  Locale,
  { title: string; description: string }
> = {
  uz: {
    title: "Avtomaktab CRM dasturi va boshqaruv tizimi | automaktab.uz",
    description:
      "O‘quvchilar, to‘lovlar, qarzdorlik, dars jadvali va davomatni bir joyda boshqaring. Filiallar holatini ko‘ring va demoni ochib sinang.",
  },
  ru: {
    title: "Программа и CRM для автошколы в Узбекистане | automaktab.uz",
    description:
      "Ведите учёт курсантов, оплат и задолженности. Планируйте занятия и отмечайте посещаемость в одной системе. Попробуйте демо.",
  },
  en: {
    title: "Driving school CRM and management software | automaktab.uz",
    description:
      "Manage students, payments, debt, schedules and attendance in one system. Compare branch results and try the demo.",
  },
};

// Search-console ownership tokens are deployment config, not code: each tag
// is rendered only when its env var is set at build time.
function buildVerification(): Metadata["verification"] {
  const google = process.env.GOOGLE_SITE_VERIFICATION;
  const yandex = process.env.YANDEX_VERIFICATION;
  const bing = process.env.BING_SITE_VERIFICATION;
  if (!google && !yandex && !bing) return undefined;
  return {
    ...(google ? { google } : {}),
    ...(yandex ? { yandex } : {}),
    ...(bing ? { other: { "msvalidate.01": bing } } : {}),
  };
}

export function buildHomeMetadata(locale: Locale): Metadata {
  const seo = SEO_METADATA[locale];

  return {
    metadataBase: new URL("https://automaktab.uz"),
    title: seo.title,
    description: seo.description,
    authors: [{ name: "automaktab.uz" }],
    creator: "automaktab.uz",
    verification: buildVerification(),
    openGraph: {
      type: "website",
      siteName: "automaktab.uz",
      title: seo.title,
      description: seo.description,
      locale: OG_LOCALE[locale],
      alternateLocale: SUPPORTED_LOCALES.flatMap((item) =>
        item === locale ? [] : [OG_LOCALE[item]],
      ),
      images: [
        {
          url: buildOpenGraphImageUrl(locale),
          width: 1200,
          height: 630,
          alt: seo.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [buildOpenGraphImageUrl(locale)],
    },
  };
}

export function buildHomePageMetadata(locale: Locale): Metadata {
  const shared = buildHomeMetadata(locale);
  const alternates = buildLocaleAlternates("/", locale);

  return {
    alternates,
    openGraph: {
      ...shared.openGraph,
      url: alternates?.canonical as string,
    },
  };
}
