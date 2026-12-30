"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const INTENT = ["wheel", "touchstart", "pointerdown", "keydown", "hashchange"] as const;

/** The home page's <main>: brings later sections in as they are reached and lands a shared #link on its section. */
export default function PageMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const element = root.current;
    if (!element) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      for (const node of gsap.utils.toArray<HTMLElement>(".sec .h2, .panel, .faq")) {
        gsap.from(node, {
          y: 16,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: node, start: "top 88%", once: true },
        });
      }
    });
    const letGo = settleHash(element);
    return () => {
      letGo();
      media.revert();
    };
  }, { scope: root });

  return <main id="main-content" ref={root} className="home" tabIndex={-1}>{children}</main>;
}

/**
 * The pinned scenes above make the page several screens taller after it loads, so the browser's own jump to a
 * #link lands short. This repeats the jump once fonts and scenes are in place, unless the visitor moved first.
 */
function settleHash(element: HTMLElement) {
  const { hash } = window.location;
  const anchor = hash ? document.getElementById(hash.slice(1)) : null;
  let pending = Boolean(anchor && element.contains(anchor));
  let frame = 0;

  function letGo() {
    pending = false;
    cancelAnimationFrame(frame);
    window.removeEventListener("load", settle);
    for (const event of INTENT) window.removeEventListener(event, letGo);
  }

  function settle() {
    void document.fonts.ready.then(() => {
      if (!pending) return;
      frame = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        frame = requestAnimationFrame(() => {
          if (!pending) return;
          letGo();
          anchor?.scrollIntoView({ block: "start", behavior: "instant" });
          ScrollTrigger.update();
        });
      });
    });
  }

  if (!pending) return letGo;
  for (const event of INTENT) window.addEventListener(event, letGo, { passive: true });
  if (document.readyState === "complete") settle();
  else window.addEventListener("load", settle, { once: true });
  return letGo;
}
