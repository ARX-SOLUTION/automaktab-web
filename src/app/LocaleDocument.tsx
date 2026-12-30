import UmamiAnalytics from "@/components/analytics/UmamiAnalytics";
import PlatformAnalyticsConsent from "@/components/analytics/PlatformAnalyticsConsent";
import type { Locale } from "@/i18n/config";

const JS_ENHANCEMENT_SCRIPT =
  "document.documentElement.classList.add('js')";

export function LocaleDocument({
  children,
  locale,
}: Readonly<{
  children: React.ReactNode;
  locale: Locale;
}>) {
  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {locale === "ru" && (
          <link rel="preload" href="/fonts/manrope-cyrillic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        )}
        <script
          id="js-enhancement"
          dangerouslySetInnerHTML={{ __html: JS_ENHANCEMENT_SCRIPT }}
        />
      </head>
      <body>
        {children}
        <UmamiAnalytics />
        <PlatformAnalyticsConsent locale={locale} />
      </body>
    </html>
  );
}
