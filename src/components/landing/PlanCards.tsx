"use client";

import { useState } from "react";
import { PLAN_KEYS, planCards, recommendPlan, type Plans } from "@/content/plan-prices";
import type { Locale } from "@/i18n/config";
import "./plans.css";

/** The owner says how big the school is; the page answers with a plan and why. */
export default function PlanCards({ plans, locale }: { plans: Plans; locale: Locale }) {
  const [students, setStudents] = useState(100);
  const [branches, setBranches] = useState(1);
  const { cards, unit, larger, picker } = planCards(plans, locale);
  const answer = recommendPlan(plans, students, branches, locale);
  const largest = Math.max(...PLAN_KEYS.map((key) => plans[key].max_students));

  return (
    <section className="plans" aria-labelledby="plans-title">
      <div className="plan-picker">
        <div>
          <h2 id="plans-title">{picker.title}</h2>
          <label>
            <span>{picker.students}</span>
            <output>{students}</output>
            <input
              type="range"
              min={10}
              max={largest + 50}
              step={10}
              value={students}
              onChange={(event) => setStudents(Number(event.target.value))}
            />
          </label>
          <label>
            <span>{picker.branches}</span>
            <output>{branches}</output>
            <input
              type="range"
              min={1}
              max={10}
              value={branches}
              onChange={(event) => setBranches(Number(event.target.value))}
            />
          </label>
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
