import type { FlowRecord } from "@/content/uz";

/** How long a record takes to fly from the form to the rows, in milliseconds. */
export const FLIGHT = 1400;

export interface Flow {
  panel: HTMLElement;
  /** When the record in flight was saved, by the page's clock; 0 when nothing flies. */
  sentAt(): number;
  /** Tells the panel whether its scene is on screen. */
  show(on: boolean): void;
  stop(): void;
}

/**
 * One record is saved and four rows take their new values. On the pinned stage the record flies there through
 * the logo and each kind of record is shown once by itself; elsewhere the rows change at once on a click.
 */
export function startFlow(stage: HTMLElement, records: FlowRecord[], onUse: () => void): Flow {
  const panel = stage.querySelector<HTMLElement>(".flow")!;
  const entry = panel.querySelector<HTMLElement>(".flow-in")!;
  const card = panel.querySelector<HTMLElement>(".flow-rows")!;
  const hub = panel.querySelector<HTMLElement>(".flow-hub")!;
  const save = panel.querySelector<HTMLButtonElement>(".flow-save")!;
  const tabs = Array.from(panel.querySelectorAll<HTMLButtonElement>(".flow-tabs button"));
  const rows = Array.from(card.children);
  let sent = 0;
  let steps: number[] = [];
  let current = 0;
  let played = 0;
  let guided = false;

  /** Runs a step of the record's flight later; at once where nothing flies. */
  function step(run: () => void, ms: number) {
    steps.push(window.setTimeout(run, stage.classList.contains("has-grains") ? ms : 0));
  }

  function clearSteps() {
    steps.forEach((id) => window.clearTimeout(id));
    steps = [];
  }

  /** Fills the form and the four rows; the rows keep their old values until the record arrives. */
  function fill(index: number) {
    const record = records[index];
    clearSteps();
    sent = 0;
    if (index !== current) {
      entry.classList.remove("swap");
      void entry.offsetWidth;
      entry.classList.add("swap");
    }
    current = index;
    tabs.forEach((tab, position) => tab.setAttribute("aria-pressed", String(position === index)));
    entry.querySelector(".flow-kind")!.textContent = record.kind;
    entry.querySelector(".flow-name")!.textContent = record.name;
    entry.querySelector(".flow-what")!.textContent = record.what;
    save.textContent = record.action;
    rows.forEach((row, position) => {
      const [label, before] = record.rows[position];
      row.className = "wait";
      row.querySelector("span")!.textContent = label;
      row.querySelector("b")!.textContent = before || "…";
      row.querySelector("s")!.textContent = before;
    });
  }

  function send() {
    fill(current);
    sent = performance.now();
    save.classList.add("press");
    step(() => save.classList.remove("press"), 260);
    hub.classList.remove("beat");
    step(() => hub.classList.add("beat"), FLIGHT * 0.42);
    records[current].rows.forEach(([, , after], position) => {
      step(() => {
        rows[position].className = "got";
        rows[position].querySelector("b")!.textContent = after;
      }, FLIGHT * 0.94 + position * 130);
    });
    if (guided) step(next, 5200);
  }

  /** Shows each kind of record once, comes back to the payment and stops there. */
  function next() {
    played += 1;
    if (played > records.length) {
      guided = false;
      return;
    }
    fill(played % records.length);
    step(send, 450);
  }

  /** Starts the tour when the scene comes into view; a visitor who leaves halfway sees it again on return. */
  function show(on: boolean) {
    if (panel.classList.contains("on") === on) return;
    panel.classList.toggle("on", on);
    if (!on && guided) {
      clearSteps();
      guided = false;
      played = 0;
    }
    if (!on || played) return;
    guided = true;
    played = -1;
    next();
  }

  function use(event: MouseEvent) {
    const button = (event.target as HTMLElement).closest("button");
    if (!button) return;
    guided = false;
    played = records.length;
    card.setAttribute("aria-live", "polite");
    onUse();
    const tab = tabs.indexOf(button);
    if (tab >= 0) fill(tab);
    step(send, tab >= 0 ? 450 : 0);
  }

  /** A keyboard visitor who tabs into the hidden scene is taken to it. */
  function reveal() {
    if (!stage.classList.contains("has-grains") || panel.classList.contains("on")) return;
    const top = stage.getBoundingClientRect().top + window.scrollY + window.innerHeight * 0.3;
    window.scrollTo({ top, behavior: "instant" });
  }

  panel.addEventListener("click", use);
  panel.addEventListener("focusin", reveal);

  return {
    panel,
    sentAt: () => sent,
    show,
    stop() {
      clearSteps();
      panel.removeEventListener("click", use);
      panel.removeEventListener("focusin", reveal);
      panel.classList.remove("on");
    },
  };
}
