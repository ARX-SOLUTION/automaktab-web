"use client";

import { useId, useState } from "react";
import { PLAN_KEYS, planCards, recommendPlan, type Plans } from "@/content/plan-prices";
import type { Locale } from "@/i18n/config";
import "./plans.css";

type SizeFieldProps = {
  label: string;
  value: number;
  max: number;
  sliderMax: number;
  onChange: (value: number) => void;
};

/**
 * One size of the school: type the exact number or drag the slider. While the
 * typed text is not a valid number the last valid one stays in use.
 */
function SizeField({ label, value, max, sliderMax, onChange }: SizeFieldProps) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);

  function type(text: string) {
    setDraft(text);
    const size = Number(text);
    if (Number.isInteger(size) && size >= 1 && size <= max) onChange(size);
  }

  function drag(text: string) {
    setDraft(null);
    onChange(Number(text));
  }

  return (
    <div className="plan-size">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={1}
        max={max}
        value={draft ?? value}
        onChange={(event) => type(event.target.value)}
        onBlur={() => setDraft(null)}
      />
      <input
        type="range"
        aria-label={label}
        min={1}
        max={sliderMax}
        value={Math.min(value, sliderMax)}
        onChange={(event) => drag(event.target.value)}
      />
    </div>
  );
}

/** The owner says how big the school is; the page answers with a plan and why. */
export default function PlanCards({ plans, locale }: { plans: Plans; locale: Locale }) {
  const [students, setStudents] = useState(100);
  const [branches, setBranches] = useState(1);
  const { cards, unit, larger, picker } = planCards(plans, locale);
  const answer = recommendPlan(plans, students, branches, locale);
  const largest = Math.max(...PLAN_KEYS.map((key) => plans[key].max_students));
  const mostBranches = Math.max(10, ...PLAN_KEYS.map((key) => (plans[key].max_branches ?? 0) + 1));

  return (
    <section className="plans" aria-labelledby="plans-title">
      <div className="plan-picker">
        <div>
          <h2 id="plans-title">{picker.title}</h2>
          <SizeField label={picker.students} value={students} max={100_000} sliderMax={largest + 50} onChange={setStudents} />
          <SizeField label={picker.branches} value={branches} max={1_000} sliderMax={mostBranches} onChange={setBranches} />
        </div>
        <div className="plan-answer" aria-live="polite">
          <p>{answer.title}</p>
          <ul>
            {answer.reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </div>
      </div>

      <ul className="plan-cards">
        {cards.map((card) => (
          <li key={card.key} data-match={card.key === answer.key || undefined}>
            <h3>
              {card.name}
              {card.key === answer.key && <span>{picker.badge}</span>}
            </h3>
            <p>{card.audience}</p>
            <p className="plan-price">
              {card.price} <span>{unit}</span>
            </p>
            {card.limits.map((limit) => (
              <p key={limit} className="plan-limit">{limit}</p>
            ))}
            <p>{card.perStudent}</p>
          </li>
        ))}
      </ul>
      <p className="plan-larger">{larger}</p>
    </section>
  );
}
