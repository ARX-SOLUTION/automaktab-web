import { ImageResponse } from "next/og";
import { isLocale, SUPPORTED_LOCALES, type Locale } from "@/i18n/config";

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

const size = { width: 1200, height: 630 };

const COPY: Record<Locale, { label: string; title: string; footer: string }> = {
  uz: {
    label: "Avtomaktab boshqaruv tizimi",
    title: "To‘lov, dars va davomat. Barchasi bir joyda.",
    footer: "To‘lov · Jadval · Davomat",
  },
  ru: {
    label: "Система управления автошколой",
    title: "Оплаты, занятия и посещаемость. В одной системе.",
    footer: "Оплаты · Расписание · Посещаемость",
  },
  en: {
    label: "Driving school management",
    title: "Your driving school. Everything in one place.",
    footer: "Payments · Schedule · Attendance",
  },
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string }> },
) {
  const { locale: candidate } = await params;
  const locale: Locale = isLocale(candidate) ? candidate : "uz";
  const copy = COPY[locale];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          flexDirection: "column",
          justifyContent: "space-between",
          overflow: "hidden",
          background: "#092634",
          color: "#FFFFFF",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: "-70px",
            bottom: "-190px",
            width: "470px",
            height: "470px",
            border: "72px solid #2563EB",
            borderRadius: "50%",
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: "34px", fontWeight: 800 }}>
            automaktab<span style={{ color: "#8DB6FF" }}>.uz</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              color: "#FFFFFF",
              fontSize: "18px",
              fontWeight: 800,
              letterSpacing: "2px",
            }}
          >
            <span
              style={{
                display: "flex",
                width: "14px",
                height: "14px",
                borderRadius: "50%",
                background: "#2563EB",
              }}
            />
            {copy.label}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            maxWidth: "920px",
            fontSize: "64px",
            fontWeight: 800,
            letterSpacing: "-3px",
            lineHeight: 1.02,
          }}
        >
          {copy.title}
        </div>
        <div
          style={{
            display: "flex",
            color: "#AAB6BE",
            fontSize: "24px",
            fontWeight: 700,
          }}
        >
          {copy.footer}
        </div>
      </div>
    ),
    size,
  );
}
