"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import type { LandingContent } from "@/content/uz";
import { BRANCH_REVENUE, REVENUE } from "@/content/home-records";
import { track } from "@/lib/analytics";
import { formatMillions, groupDigits } from "@/lib/money";
import { startFlow } from "./flow";
import { startGrains } from "./grains";

gsap.registerPlugin(useGSAP);

interface MoneyStageProps {
  content: LandingContent["stage"];
  records: LandingContent["records"];
}

/** One record is entered and lands in four places, then the day's money gathers into a figure and splits by branch. */
export default function MoneyStage({ content, records }: MoneyStageProps) {
  const root = useRef<HTMLElement>(null);
  const total = groupDigits(REVENUE);
  const millions = formatMillions(REVENUE, records.decimal);
  const first = content.records[0];

  useGSAP(() => {
    const stage = root.current;
    if (!stage) return;
    const flow = startFlow(stage, content.records, () => track("finance_preview_interact", { action: "record_saved" }));
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => startGrains(stage, flow, { full: total, millions }));
    return () => {
      media.revert();
      flow.stop();
    };
  }, { scope: root });

  return (
    <section ref={root} className="stage" aria-label={content.label}>
      <div className="stage-pin">
        <canvas className="grains" aria-hidden="true" />
        <div className="wrap stage-copy">
          {content.views.map((view, index) => (
            <div key={view.muted} className={index ? "say" : "say on"}>
              <h2 className="h2"><span className="mute">{view.muted}</span> {view.rest}</h2>
              <p>{view.text}</p>
              {view.spoken && <p className="sr">{view.spoken}</p>}
            </div>
          ))}
        </div>

        <div className="wrap stage-static">
          <div className="frag">
            <div className="frag-head"><span>{content.summary.title}</span><span>{content.summary.branches}</span></div>
            <div className="frag-big">{total} {records.currency}</div>
            {BRANCH_REVENUE.map(({ branch, amounts, sum }) => (
              <div key={branch} className="branch">
                <div className="branch-top"><b>{records.branches[branch]}</b><span>{groupDigits(sum)}</span></div>
                <div className="bar"><i style={{ width: `${(sum / BRANCH_REVENUE[0].sum * 100).toFixed(1)}%` }} /></div>
                <small>{amounts.length} {content.summary.payments}</small>
              </div>
            ))}
          </div>
        </div>

        <div className="flow">
          <div className="flow-in">
            <div className="flow-tabs" role="group" aria-label={content.tabsLabel}>
              {content.records.map((record, index) => (
                <button key={record.tab} type="button" aria-pressed={index === 0}>{record.tab}</button>
              ))}
            </div>
            <div className="flow-rec">
              <p className="flow-kind">{first.kind}</p>
              <p className="flow-name">{first.name}</p>
              <p className="flow-what">{first.what}</p>
              <button className="flow-save" type="button">{first.action}</button>
            </div>
          </div>
          <span className="flow-hub" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- a 7 KB SVG gains nothing from the optimiser */}
            <img src="/images/logo-mark.svg" alt="" width={40} height={34} />
          </span>
          <ul className="flow-rows">
            {first.rows.map(([label, before, after]) => (
              <li key={label}><span>{label}</span><p><b>{after}</b><s>{before}</s></p></li>
            ))}
          </ul>
        </div>

        <div className="stage-ui" aria-hidden="true">
          <p className="lab cap"><span hidden>{content.received.million} </span>{content.received.rest}</p>
          {BRANCH_REVENUE.map(({ branch, sum }) => (
            <p key={branch} className="lab head">
              <b>{records.branches[branch]}</b><span>{groupDigits(sum)} {records.currency}</span>
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
