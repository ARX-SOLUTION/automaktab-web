import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Scroll lengths in hundredths of a screen; together they fill the 800vh of `.held`. */
const ASK = 45;
const PROOF = 65;
const LENGTH = 800;

/** Above this speed, in px per second, the scene waits for the flick to end before it moves. */
const FLICK = 2500;

/** Where a step starts. Even steps ask, odd steps answer, the last one closes. */
function markOf(step: number) {
  return (step >> 1) * (ASK + PROOF) + (step % 2 ? ASK : 0);
}

/** How far a message sits from its place while the chat has the whole screen: large, in the middle. */
function chatPlaces(act: HTMLElement) {
  const box = (selector: string) => act.querySelector(selector)!.getBoundingClientRect();
  const room = act.getBoundingClientRect();
  const ask = box(".ask");
  const staff = box(".staff");
  const mode = box(".mode");
  const narrow = room.width < 700;
  const width = Math.min(room.width, 860);
  const left = room.left + (room.width - width) / 2;
  const big = Math.min(1.75, (width * 0.96) / ask.width);
  const second = narrow ? 1 : 1.5;
  const head = mode.height + 28;
  const gap = narrow ? 24 : 32;
  const top = room.top + Math.max(0, (room.height - head - ask.height * big - gap - staff.height * second) / 2);
  return {
    column: window.matchMedia("(max-width: 1023px)").matches,
    mode: { x: left - mode.left, y: top - mode.top },
    ask: { x: left + width - ask.right, y: top + head - ask.top, scale: big, transformOrigin: "100% 0" },
    staff: { x: left - staff.left, y: top + head + ask.height * big + gap - staff.top, scale: second, transformOrigin: "0 0" },
  };
}

/**
 * One question as a paused film with two stops: "ask" ends the chat, "answer" ends on the program's window.
 * Parts are hidden by opacity alone, so the keyboard and screen readers still reach every question.
 */
function film(act: HTMLElement) {
  const line = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
  if (act.classList.contains("act-end")) {
    line.fromTo(act.children, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.12 });
    return line.addLabel("ask");
  }
  const find = (selector: string) => act.querySelector(selector);
  const place = chatPlaces(act);
  const rest = place.column ? 0 : 0.65;
  gsap.set(find(".mode"), place.mode);
  gsap.set(find(".ask"), place.ask);
  gsap.set(find(".staff"), place.staff);
  line.fromTo(find(".ask"), { opacity: 0, scale: place.ask.scale * 0.9 }, { opacity: 1, scale: place.ask.scale, duration: 0.35 });
  line.fromTo(find(".who"), { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.6);
  line.fromTo(find(".dots"), { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.6);
  line.fromTo(act.querySelectorAll(".dots i"), { y: 0 }, { y: -5, duration: 0.18, stagger: { each: 0.1, repeat: 3, yoyo: true }, ease: "sine.inOut" }, 0.65);
  line.to(find(".dots"), { opacity: 0, duration: 0.1 }, 1.45);
  line.fromTo(find(".reply"), { opacity: 0, scale: 0.9, transformOrigin: "0 100%" }, { opacity: 1, scale: 1, duration: 0.3 }, 1.45);
  line.addLabel("ask");
  line.to([find(".ask"), find(".staff"), find(".mode")], { x: 0, y: 0, scale: 1, duration: 0.6, ease: "power3.inOut" }, "ask");
  line.to([find(".staff"), find(".mode")], { opacity: rest, duration: place.column ? 0.15 : 0.6, ease: "none" }, "ask");
  line.call(() => { act.classList.add("run"); }, undefined, "ask+=.6");
  line.fromTo(find(".proof"), { opacity: 0, y: 40, pointerEvents: "none" }, { opacity: 1, y: 0, pointerEvents: "auto", duration: 0.55 }, "ask+=.42");
  return line.addLabel("answer");
}

/**
 * Pins the questions, one to a screen. Scrolling only picks the step; every step then plays at its own pace,
 * so a fast flick can never throw several questions at the reader. Returns a function that undoes everything.
 */
export function startQuestions(section: HTMLElement) {
  const stage = section.querySelector<HTMLElement>(".acts")!;
  const acts = Array.from(section.querySelectorAll<HTMLElement>(".act"));
  const topics = Array.from(section.querySelectorAll<HTMLButtonElement>(".rail button"));
  const last = (acts.length - 1) * 2;
  let scene: gsap.Context | null = null;
  let trigger: ScrollTrigger | null = null;
  let sceneRoom = "";
  let active = true;

  function stepAt(progress: number) {
    let step = 0;
    while (step < last && markOf(step + 1) <= progress * LENGTH) step += 1;
    return step;
  }

  /** Builds the films and lets the scroll position choose the step. */
  function play() {
    const films = acts.map(film);
    let now = -1;
    let move: gsap.core.Tween | null = null;

    function runTo(line: gsap.core.Timeline, stop: string, vars?: gsap.TweenVars) {
      move?.kill();
      move = line.tweenTo(stop, vars);
    }

    /** The order never changes: question, staff reply, program. A reader who scrolls on early gets it twice as fast. */
    function show(next: number) {
      if (next === now) return;
      const forward = next > now;
      const before = now >> 1;
      const after = next >> 1;
      const stop = next % 2 ? "answer" : "ask";
      now = next;
      if (before !== after) {
        if (acts[before]) {
          acts[before].classList.remove("on");
          gsap.set(acts[before], { opacity: 0, overwrite: true });
          films[before].pause(0);
        }
        acts[0].classList.remove("on");
        acts[after].classList.add("on");
        gsap.fromTo(acts[after], { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "none", overwrite: true });
        topics.forEach((topic, index) => {
          if (index === after) topic.setAttribute("aria-current", "step");
          else topic.removeAttribute("aria-current");
        });
      }
      if (forward) {
        const early = next % 2 === 1 && films[after].time() < films[after].labels.ask;
        films[after].timeScale(early ? 2 : 1);
        runTo(films[after], stop);
        return;
      }
      if (before === after) {
        runTo(films[after], stop, { duration: 0.4 });
        return;
      }
      move?.kill();
      acts[after].classList.add("run");
      films[after].pause(stop);
    }

    const fills = gsap.timeline({ defaults: { ease: "none", duration: ASK + PROOF } });
    topics.forEach((topic) => { fills.fromTo(topic, { "--fill": 0 }, { "--fill": 1 }); });
    fills.to({}, { duration: LENGTH - fills.duration() });
    acts[0].classList.add("on");

    const settle = gsap.delayedCall(0.12, () => { if (trigger) show(stepAt(trigger.progress)); }).pause();
    trigger = ScrollTrigger.create({
      animation: fills,
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.3,
      onUpdate: (self) => {
        if (Math.abs(self.getVelocity()) > FLICK) {
          settle.restart(true);
          return;
        }
        settle.pause();
        show(stepAt(self.progress));
      },
      onRefresh: (self) => {
        if (self.progress) show(stepAt(self.progress));
      },
    });
    ScrollTrigger.create({ trigger: section, start: "top 45%", onEnter: () => show(Math.max(now, 0)) });
  }

  /** True when every question with its window fits one screen. */
  function fits() {
    section.classList.add("held");
    const room = stage.clientHeight;
    return acts.every((act) => Array.from(act.children).every((part) => {
      const { offsetTop, offsetHeight } = part as HTMLElement;
      return offsetTop + offsetHeight <= room;
    }));
  }

  function strike() {
    scene?.revert();
    scene = null;
    trigger = null;
    for (const act of acts) act.classList.remove("on", "run");
    for (const topic of topics) topic.removeAttribute("aria-current");
  }

  /** Pins the scene where it fits; elsewhere the questions simply follow one another. Built again only when its room changes. */
  function arrange() {
    if (!active) return;
    const room = fits() ? `${section.clientWidth}x${stage.clientHeight}` : "";
    section.classList.toggle("held", Boolean(room));
    if (scene && sceneRoom === room) return;
    strike();
    sceneRoom = room;
    if (room) scene = gsap.context(play);
    ScrollTrigger.refresh();
  }

  /**
   * Keeps the pinned height while fonts load for a reader who is already past the start, after a reload or a
   * language change. Without it the page gets shorter for a moment and moves under them.
   */
  function reserve() {
    const pinned = fits();
    section.classList.toggle("held", pinned && section.getBoundingClientRect().top < 0);
  }

  /** A topic in the rail opens its answer. */
  function jump(event: MouseEvent) {
    const button = (event.target as HTMLElement).closest("button");
    const index = button ? topics.indexOf(button) : -1;
    if (index < 0 || !trigger) return;
    const part = (markOf(index * 2 + 1) + 1) / LENGTH;
    window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * part, behavior: "instant" });
  }

  /** A keyboard visitor who tabs to a control that is not on screen yet is taken to its answer. */
  function reveal(event: FocusEvent) {
    const index = acts.findIndex((act) => act.contains(event.target as Node));
    const step = Math.min(index * 2 + 1, last);
    if (index < 0 || !trigger || stepAt(trigger.progress) === step) return;
    const part = (markOf(step) + 1) / LENGTH;
    window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * part, behavior: "instant" });
  }

  const rail = section.querySelector<HTMLElement>(".rail")!;
  const soon = gsap.delayedCall(0.2, arrange).pause();
  const onResize = () => { soon.restart(true); };
  rail.addEventListener("click", jump);
  stage.addEventListener("focusin", reveal);
  window.addEventListener("resize", onResize);
  reserve();
  document.fonts.ready.then(arrange);

  return () => {
    active = false;
    soon.kill();
    rail.removeEventListener("click", jump);
    stage.removeEventListener("focusin", reveal);
    window.removeEventListener("resize", onResize);
    strike();
    section.classList.remove("held");
  };
}
