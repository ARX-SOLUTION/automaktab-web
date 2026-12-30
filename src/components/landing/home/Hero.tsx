"use client";

import { useRef, useState, type CSSProperties } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { LandingContent } from "@/content/uz";
import { NEW_STUDENTS, PAYMENTS, REVENUE, type TileTone } from "@/content/home-records";
import type { Locale } from "@/i18n/config";
import { formatMillions, groupDigits } from "@/lib/money";
import DemoLink from "../DemoLink";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const BRAND = "automaktab.uz";
const TILE_CLASS: Record<TileTone, string> = { plain: "tile", line: "tile tile-line", ink: "tile tile-ink" };

/** Seconds from the first paint until a tile starts to move; the counters follow the same clock. */
const payStart = (order: number) => 0.55 + order * 0.085;
const joinStart = (order: number) => 0.7 + order * 0.1;

/** When a tile comes in and from which side. */
function entrance(start: number, index: number, total: number): CSSProperties {
  return { "--at": `${start.toFixed(3)}s`, "--side": index < (total - 1) / 2 ? -1 : 1 } as CSSProperties;
}

interface HeroProps {
  content: LandingContent["hero"];
  records: LandingContent["records"];
  demo: string;
  locale: Locale;
}

/** The day's records gather around the owner's phone, and its morning report adds them up. */
export default function Hero({ content, records, demo, locale }: HeroProps) {
  const root = useRef<HTMLElement>(null);
  const pay = useRef<HTMLSpanElement>(null);
  const joined = useRef<HTMLElement>(null);
  const [hot, setHot] = useState("");
  const nameOf = (person: string) => records.names[person] ?? person;

  useGSAP(() => {
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const scroll = () => ({ trigger: root.current, start: "top top", end: "bottom top", scrub: true });
      gsap.to(".row-pay", { xPercent: -3.5, ease: "none", scrollTrigger: scroll() });
      gsap.to(".row-new", { xPercent: 3.5, ease: "none", scrollTrigger: scroll() });
      return countUp(pay.current, joined.current);
    });
  }, { scope: root });

  return (
    <section ref={root} className="hero" aria-labelledby="hero-heading">
      <h1 className="h1" id="hero-heading">
        <span className="w"><span>{content.titleStart}</span></span>{" "}
        <span className="w mute"><span>{content.titleMuted}</span></span>{" "}
        <span className="w"><span>{content.titleEnd}</span></span>
      </h1>

      <div className="scene">
        <div
          className="band"
          aria-hidden="true"
          onPointerOver={(event) => setHot((event.target as HTMLElement).closest<HTMLElement>(".tile")?.dataset.kind ?? "")}
          onPointerLeave={() => setHot("")}
        >
          <div className="row row-pay">
            {PAYMENTS.map((payment, index) => (
              <div
                key={payment.person}
                className={TILE_CLASS[payment.tone]}
                data-kind="pay"
                style={entrance(payStart(payment.order), index, PAYMENTS.length)}
              >
                <span className="tile-top"><span>{content.tiles.payment}</span><span>{payment.time}</span></span>
                <span className="tile-big">{formatMillions(payment.amount, records.decimal)}<small>{content.tiles.million}</small></span>
                <span className="tile-who">{nameOf(payment.person)}<small>{records.branches[payment.branch]}</small></span>
              </div>
            ))}
          </div>
          <div className="row row-new">
            {NEW_STUDENTS.map((student, index) => (
              <div
                key={student.person}
                className={TILE_CLASS[student.tone]}
                data-kind="new"
                style={entrance(joinStart(student.order), index, NEW_STUDENTS.length)}
              >
                <span className="tile-top"><span>{content.tiles.joined}</span><span>{content.tiles.category}</span></span>
                <span className="tile-big">{student.group}</span>
                <span className="tile-who">{nameOf(student.person)}<small>{records.branches[student.branch]}</small></span>
              </div>
            ))}
          </div>
        </div>

        <div className={hot ? `phone hot-${hot}` : "phone"}>
          <div className="phone-body">
            <div className="screen">
              <div className="status"><span>08:00</span><i aria-hidden="true"><b /><b /><b /><b /></i></div>
              <div className="chat-head">
                {/* eslint-disable-next-line @next/next/no-img-element -- a 7 KB SVG gains nothing from the optimiser */}
                <img src="/images/logo-mark-dark.svg" alt="" width={34} height={34} />
                <div><div className="chat-name">{BRAND}</div><div className="chat-sub">{content.report.sender}</div></div>
              </div>
              <div className="chat">
                <span className="day">{content.report.day}</span>
                <div className="msg">
                  <p className="msg-title">{content.report.title}</p>
                  <dl>
                    <div className="kv kv-pay">
                      <dt>{content.report.revenue}</dt>
                      <dd><span ref={pay} className="count">{groupDigits(REVENUE)}</span> {records.currency}</dd>
                    </div>
                    <div className="kv kv-new">
                      <dt>{content.report.joined}</dt>
                      <dd ref={joined} className="count">{NEW_STUDENTS.length}</dd>
                    </div>
                  </dl>
                  <time>08:00</time>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="lede"><b>{BRAND}</b>{content.description.slice(BRAND.length)}</p>
      <DemoLink locale={locale} place="hero_lane" className="cta">{demo}</DemoLink>
    </section>
  );
}

/**
 * Runs the report's two figures up as the tiles land. The tiles move in CSS from the first paint, so the
 * count joins their clock; on a slow start, when the figures are already on screen, they simply stay.
 */
function countUp(pay: HTMLElement | null, joined: HTMLElement | null) {
  if (!pay || !joined) return;
  const elapsed = Number(pay.getAnimations()[0]?.currentTime ?? Infinity) / 1000;
  if (elapsed > payStart(0)) return;

  const total = { pay: 0, joined: 0 };
  const paint = () => {
    pay.textContent = groupDigits(Math.round(total.pay));
    joined.textContent = String(Math.round(total.joined));
  };
  const line = gsap.timeline({ defaults: { ease: "power2.out", onUpdate: paint } });
  let sum = 0;
  for (const payment of [...PAYMENTS].sort((first, second) => first.order - second.order)) {
    sum += payment.amount;
    line.to(total, { pay: sum, duration: 0.45 }, payStart(payment.order) + 0.4);
  }
  for (let order = 0; order < NEW_STUDENTS.length; order += 1) {
    line.to(total, { joined: order + 1, duration: 0.3 }, joinStart(order) + 0.4);
  }
  paint();
  line.time(elapsed);

  return () => {
    line.kill();
    pay.textContent = groupDigits(REVENUE);
    joined.textContent = String(NEW_STUDENTS.length);
  };
}
