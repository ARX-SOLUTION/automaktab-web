"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import type { LandingContent, QuestionCopy } from "@/content/uz";
import type { Locale } from "@/i18n/config";
import { track } from "@/lib/analytics";
import { groupDigits } from "@/lib/money";
import DemoLink from "../DemoLink";
import { startQuestions } from "./questions-motion";

gsap.registerPlugin(useGSAP);

type Copy = LandingContent["questions"];

interface QuestionsProps {
  content: Copy;
  records: LandingContent["records"];
  demo: string;
  locale: Locale;
}

/**
 * Seven questions an owner asks today, each answered twice: by a member of staff, then by the program.
 * Without motion, or where a question does not fit one screen, they follow one another as a plain list.
 * While the dark screens are behind the header, the root carries `dark-behind` so its white veil lifts.
 */
export default function Questions({ content, records, demo, locale }: QuestionsProps) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => root.current ? startQuestions(root.current) : undefined);
  }, { scope: root });

  useEffect(() => {
    if (!root.current) return;
    const page = document.documentElement;
    const watch = new IntersectionObserver(
      ([entry]) => page.classList.toggle("dark-behind", entry.isIntersecting),
      { rootMargin: "0px 0px -90% 0px" },
    );
    watch.observe(root.current);
    return () => {
      watch.disconnect();
      page.classList.remove("dark-behind");
    };
  }, []);

  const acts: Array<{ copy: QuestionCopy; window: ReactNode }> = [
    { copy: content.debt, window: <DebtWindow copy={content.debt} records={records} locale={locale} /> },
    { copy: content.car, window: <CarWindow copy={content.car} branch={records.branches[2]} /> },
    { copy: content.fuel, window: <FuelWindow copy={content.fuel} /> },
    { copy: content.repair, window: <RepairWindow copy={content.repair} branch={records.branches[2]} /> },
    { copy: content.driving, window: <DrivingWindow copy={content.driving} /> },
    { copy: content.ads, window: <AdsWindow copy={content.ads} /> },
    { copy: content.audit, window: <AuditWindow copy={content.audit} /> },
  ];

  return (
    <section ref={root} className="qs" id="yol" aria-labelledby="questions-heading">
      <div className="qs-pin">
        <h2 className="sr" id="questions-heading">{content.title}</h2>
        <ol className="acts">
          {acts.map(({ copy, window }) => (
            <li key={copy.topic} className="act">
              <div className="talk">
                <p className="mode">{content.asking}</p>
                <h3 className="ask">{copy.ask}</h3>
                <div className="staff">
                  <p className="who">{copy.who}</p>
                  <div className="bubble">
                    <span className="dots" aria-hidden="true"><i /><i /><i /></span>
                    <p className="reply">{copy.reply}</p>
                  </div>
                </div>
              </div>
              <div className="proof">
                <p className="mode">{content.seeing}</p>
                {window}
              </div>
            </li>
          ))}
          <li className="act act-end">
            <p className="big">{content.end.title} <b>{content.end.accent}</b></p>
            <DemoLink locale={locale} place="questions" className="btn btn-white">{demo}</DemoLink>
            <p>{content.end.more}</p>
          </li>
        </ol>
        <ol className="rail" aria-label={content.railLabel}>
          {acts.map(({ copy }) => (
            <li key={copy.topic}><button type="button"><i /><span>{copy.topic}</span></button></li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** The program's window: its name, an optional period, the content and the line that explains it. */
function Window({ copy, period, className = "", children }: { copy: QuestionCopy; period?: string; className?: string; children: ReactNode }) {
  return (
    <div className={`window ${className}`.trim()}>
      <p className="window-bar">
        {/* eslint-disable-next-line @next/next/no-img-element -- a 7 KB SVG gains nothing from the optimiser */}
        <img src="/images/logo-mark.svg" alt="" width={30} height={26} />
        {copy.window}
        {period && <span>{period}</span>}
      </p>
      {children}
      <p className="note">{copy.note}</p>
    </div>
  );
}

/** Each student who pays leaves the list, and the headline drops by that sum. */
function DebtWindow({ copy, records, locale }: { copy: Copy["debt"]; records: LandingContent["records"]; locale: Locale }) {
  const [paid, setPaid] = useState<string[]>([]);
  const owing = copy.debtors.filter((debtor) => !paid.includes(debtor.name));
  const sum = owing.reduce((total, debtor) => total + debtor.amount, 0);
  const plural = new Intl.PluralRules(locale).select(owing.length);
  const people = plural === "one" || plural === "few" ? copy.people[plural] : copy.people.many;
  const amount = groupDigits(sum).replace(/ /g, "\u00A0");

  return (
    <Window copy={copy} className="sc-qarz">
      <p className="answer" aria-live="polite">
        {owing.length ? `${owing.length}\u00A0${people}. ${amount}\u00A0${records.currency}.` : copy.allPaid}
      </p>
      <ul className="sc-list">
        {copy.debtors.map((debtor) => {
          const isPaid = paid.includes(debtor.name);
          return (
            <li key={debtor.name} data-debt={debtor.amount} className={isPaid ? "paid" : undefined}>
              <span><b>{debtor.name}</b><small>{records.branches[debtor.branch]}</small></span>
              <span className="num">{groupDigits(debtor.amount)}</span>
              <button
                className={isPaid ? "mini press" : "mini"}
                type="button"
                aria-label={`${debtor.name}: ${copy.paidButton}`}
                disabled={isPaid}
                onClick={() => {
                  setPaid([...paid, debtor.name]);
                  track("finance_preview_interact", { action: "debt_paid" });
                }}
              >
                {copy.paidButton}
              </button>
            </li>
          );
        })}
      </ul>
    </Window>
  );
}

function CarWindow({ copy, branch }: { copy: Copy["car"]; branch: string }) {
  return (
    <Window copy={copy} className="sc-kimda">
      <p className="answer">{copy.answer}</p>
      <p className="sc-head"><span>{copy.car}</span><span>{branch}</span></p>
      <div className="hand">
        <p><b>{copy.from.name}</b><small>{copy.from.action}</small></p>
        <span className="hand-way">
          <svg className="hand-car" viewBox="0 0 64 28" width="64" height="28" aria-hidden="true">
            <path d="M4 20v-5.5c0-1.6 1-2.9 2.6-3.2L17 9.5 24.6 4c.8-.6 1.8-.9 2.8-.9h11.9c1.3 0 2.6.5 3.5 1.4l5.4 5.1 8.9 1.7c2 .4 3.4 2.1 3.4 4.1V20c0 1.1-.9 2-2 2H6c-1.1 0-2-.9-2-2Z" fill="currentColor" />
            <path d="M22.4 9.6 27 6.2h5v3.4h-9.6Zm12.6 0V6.2h4.4c.5 0 1 .2 1.4.6l3 2.8H35Z" fill="#fff" />
            <circle cx="16" cy="21.5" r="5" fill="currentColor" stroke="#F3F5F7" strokeWidth="2" />
            <circle cx="48" cy="21.5" r="5" fill="currentColor" stroke="#F3F5F7" strokeWidth="2" />
          </svg>
        </span>
        <p><b>{copy.to.name}</b><small>{copy.to.action}</small></p>
      </div>
      <Pairs rows={copy.rows} />
    </Window>
  );
}

function FuelWindow({ copy }: { copy: Copy["fuel"] }) {
  return (
    <Window copy={copy} period={copy.period}>
      <p className="answer">{copy.answer}</p>
      <ul className="sc-list">
        {copy.receipts.map((receipt) => (
          <li key={receipt.car}>
            <span><b>{receipt.car}</b><small>{receipt.detail}</small></span>
            <span className="num">{groupDigits(receipt.amount)}</span>
          </li>
        ))}
      </ul>
    </Window>
  );
}

function RepairWindow({ copy, branch }: { copy: Copy["repair"]; branch: string }) {
  return (
    <Window copy={copy}>
      <p className="answer">{copy.answer}</p>
      <p className="sc-head"><span>{copy.car}</span><span>{branch}</span></p>
      <Pairs rows={copy.rows} />
    </Window>
  );
}

function DrivingWindow({ copy }: { copy: Copy["driving"] }) {
  return (
    <Window copy={copy} className="sc-haydash">
      <p className="answer">{copy.answer}</p>
      <p className="sc-head"><span>{copy.student}</span><span>{copy.category}</span></p>
      <p className="sc-big">{copy.hours} <small>{copy.quota}</small></p>
      <div className="road"><i /></div>
      <p className="sc-cap">{copy.caption}</p>
      <ul className="sc-list">
        {copy.sessions.map((session) => (
          <li key={session.time}>
            <span><b>{session.time}</b><small>{session.detail}</small></span>
            <span className="state">{session.state}</span>
          </li>
        ))}
      </ul>
    </Window>
  );
}

/** People who came from one ad, a dot for each, and one late call the visitor can log. */
function AdsWindow({ copy }: { copy: Copy["ads"] }) {
  const [called, setCalled] = useState(false);
  const before = (index: number) => copy.stages.slice(0, index).reduce((sum, stage) => sum + stage.count, 0);

  return (
    <Window copy={copy} className={called ? "sc-insta" : "sc-insta waiting"}>
      <p className="answer">{copy.answer}</p>
      <p className="sc-head"><span>{copy.source}</span><span>{copy.period}</span></p>
      <ul className="crowd">
        {copy.stages.map((stage, index) => (
          <li key={stage.name}>
            <span>{stage.name}</span>
            <span className="folk" aria-hidden="true">
              {Array.from({ length: stage.count }, (_, person) => (
                <i key={person} style={{ "--i": before(index) + person } as CSSProperties} />
              ))}
            </span>
            <b>{stage.count}</b>
          </li>
        ))}
      </ul>
      <ul className="sc-list">
        <li className="call">
          <span><b>{copy.call.name}</b><small>{copy.call.late}</small></span>
          <button
            className="mini"
            type="button"
            data-called
            onClick={() => {
              setCalled(true);
              track("finance_preview_interact", { action: "call_logged" });
            }}
          >
            {copy.call.button}
          </button>
          <span className="state" role="status">{called ? copy.call.done : ""}</span>
        </li>
      </ul>
    </Window>
  );
}

function AuditWindow({ copy }: { copy: Copy["audit"] }) {
  return (
    <Window copy={copy} period={copy.period} className="sc-tarix">
      <p className="answer">{copy.answer}</p>
      <ul className="sc-list log">
        {copy.changes.map((change) => (
          <li key={change.time}>
            <time>{change.time}</time>
            <span><b>{change.what}</b><small>{change.who}</small></span>
            <span className="was">{change.before && <s>{change.before}</s>} {change.after}</span>
          </li>
        ))}
      </ul>
    </Window>
  );
}

function Pairs({ rows }: { rows: Array<[string, string]> }) {
  return (
    <ul className="sc-list">
      {rows.map(([label, value]) => <li key={label}><span>{label}</span><b>{value}</b></li>)}
    </ul>
  );
}
