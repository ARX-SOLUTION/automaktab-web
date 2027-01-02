---
name: AutoMaktab
description: White pages, ink type, one blue; the product explains itself through motion
colors:
  ink: "#092634"
  ink-hover: "#0E3A4F"
  body: "#4A5B66"
  muted: "#5A6973"
  paper: "#FFFFFF"
  surface: "#F3F5F7"
  line: "#E3E7EB"
  accent: "#2563EB"
  screen: "#06202C"
  bubble: "#0E3445"
  error: "#B3301A"
typography:
  display:
    fontFamily: "Manrope, sans-serif"
    fontWeight: 300
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Manrope, sans-serif"
    fontSize: "clamp(30px, 3vw, 46px)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Manrope, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.53
  control:
    fontFamily: "Manrope, sans-serif"
    fontSize: "15px"
    fontWeight: 600
  mono:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "12px"
    fontWeight: 500
rounded:
  field: "8px"
  control: "12px"
  button: "14px"
  panel: "22px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.button}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
  field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    height: "52px"
  header-pill:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.panel}"
    height: "64px"
---

# Design System: AutoMaktab

## Overview

**Creative North Star: "Ask, and see the answer"**

A driving-school owner recognises their own question, sees how it is answered today, and then sees the program's window answer it. The page is white, the type is ink, and one blue marks what the program does. The decision and its reasons are in [ADR 0006](docs/adr/0006-questions-and-answers-landing.md).

## Colors

Ink carries text and the primary button. Blue (`accent`) is kept for the owner's message, changed values, links and focus. The question scene is the only dark screen. A staff reply there is a muted wine colour: close to the palette, but plainly the unhappy answer. Colour is never the only signal. Text contrast is at least 4.5:1; large grey headline words are at least 3:1.

Tokens: `src/app/globals.css` (`--c-*`) for every page, `src/components/landing/home/home.css` (on `.home`) for the home page.

## Typography

Manrope for everything, JetBrains Mono for versions and identifiers. A headline sets its first words light and grey and its answer in ink at 600. No weight above 600 in headings. Text on the home page is never smaller than 12px. Fonts are self-hosted in `public/fonts` and declared in `src/app/fonts.css`; do not go back to `next/font/google`, whose downloads broke builds at random.

## Layout

- **Header:** two floating pills from 1024px (logo and sections; languages, login and demo), one 60px bar below. On phones login and languages are in the menu.
- **Hero:** headline, the owner's phone with the morning report, the day's records moving behind it, one sentence, one button.
- **Questions:** seven, one to a screen.
- **Money:** one record lands in four places, then the day's money, then the branches.
- **Offer, FAQ, footer.** Nothing else on the home page.

Controls are at least 44px high. Article tags use a concentric radius of half the single-line outer height; text-only padding adds 0.21 × radius to the existing inline padding. Long labels may wrap without shrinking the text or click target; the cap stretches vertically while its horizontal radius keeps the text inset consistent.

## Motion

- **Scroll picks the step, time plays it.** The question scene is pinned with CSS `sticky`; ScrollTrigger only chooses a step, and each step plays at its own pace. A fast flick never shows two questions.
- **It must fit or let go.** The scene is pinned only when every question with its window fits the screen. Otherwise, and with reduced motion or without JavaScript, the questions are a plain list.
- **Hide with opacity, not visibility.** Every question stays reachable by keyboard and screen reader; focusing a hidden control scrolls to its answer.
- **Grains:** the particle drawing is WebGL2, is built only near the viewport and falls back to static cards.
- **Numbers never contradict.** Every figure in the hero, the flow and the branches is computed from `src/content/home-records.ts`; `tests/home-records.test.ts` checks the copy against it.

## Do's and Don'ts

- **Do** keep one idea to a screen and one primary action.
- **Do** show the product as authored HTML and SVG with invented names.
- **Don't** render CRM screenshots, invent customers or testimonials, or claim a feature the product does not have.
- **Don't** put a "sample" label on the home page scenes: the owner asked for them to go. The supporting pages keep theirs.
- **Don't** add gradients, glass, decorative shadows or a second accent.

## Taste rules from corrections

### Copy

- **A marketing page contains only the main sections. It never ships as a generic template with too much text.**
  Why: the site looked like slop, was hard to look at, and had far too much text.
  <!-- 2026-12-26: "webste slop bo'yib yotibdi ve judda ko'rimsiz matn ko'p!" and "15 ta page bo'lishi kerak emas! asosiy qismlarni qil!" -->

- **Few words, each doing a lot: plain spoken Uzbek, short sentences, "o‘quvchi" and never "talaba".**
  Why: the owner must understand it at a glance, without effort.
  <!-- 2026-12-30: "Oz so'z bilan ko'p ma'no ifoda olsin", "Qisqa, aniq, lo'nda tushunarli bo'lsin" -->

### Motion

- **One question to a screen. The next one never appears before the first can be read.**
  Why: three questions arrived at once and could not be told apart.
  <!-- 2026-12-30: "birinchisini o'qib ulgirmsasimdan 2 chisi chiqib kelmoqda" -->
- **A question and its answer look like a Telegram chat: question right, answer left in an unhappy colour, then the program's window.**
  Why: it was not clear who was answering, or why.
  <!-- 2026-12-30: "xuddi chat shaklida bersa ... o'ng tomonda savol, chap tomonda javob" -->

### Layout

- **Landing hierarchy, typography, color, and spacing stay in one system. Do not add decoration. Each decision has to make the product easier to understand.**
  Why: good design is not about adding more.
  <!-- 2026-12-26: professional landing post, "shunaqa qilib version 4 ni tayyorla!" -->

### Shapes

- **A particle-scene car reads as a learner sedan. It never uses a toy car with a dome roof and a hook at the back.**
  Why, inferred: the earlier drawing looked like a toy. Not yet confirmed.
  <!-- 2026-12-26: "HA DAVOM ET MOSHINA YOQMAYAPTI" -->
