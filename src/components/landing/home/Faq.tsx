"use client";

import type { LandingContent } from "@/content/uz";
import { track } from "@/lib/analytics";

/** Questions in two columns; the browser keeps one answer open at a time. */
export default function Faq({ content }: { content: LandingContent["faq"] }) {
  const half = Math.ceil(content.items.length / 2);

  return (
    <section className="sec sec-next" id="savollar" aria-labelledby="faq-heading">
      <div className="wrap">
        <h2 className="h2" id="faq-heading"><span className="mute">{content.titleMuted}</span> {content.title}</h2>
        <div className="faq">
          {[content.items.slice(0, half), content.items.slice(half)].map((column, side) => (
            <div className="faq-col" key={side}>
              {column.map((item, index) => (
                <details key={item.question} name="faq" open={side + index === 0}>
                  <summary onClick={() => track("faq_open", { index: side * half + index })}>{item.question}</summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
