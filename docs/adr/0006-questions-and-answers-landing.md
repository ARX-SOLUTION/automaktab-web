# Build the landing around the owner's questions

The home page asks the seven questions a driving-school owner asks every day, shows how each is answered now, and then shows the program's window answering it. It supersedes the visual part of [ADR 0005](./0005-road-signal-landing-visual-system.md) and the later rounded, lime system. [ADR 0001](./0001-public-brand-and-control-center-direction.md) still governs the public name, the demo as the primary action and the ban on unsupported claims; ADR 0005 still supplies the habit of short copy.

The owner chose this direction from a working sample on 2026-12-30.

- **One question to a screen.** The scene is pinned for eight screens. The usual rule against pinned scenes is set aside here on purpose: in the unpinned version several questions arrived at once and were not read. Scrolling chooses the step and never drives the animation, the topic rail jumps to any answer, and the scene lets go where it does not fit, with reduced motion and without JavaScript.
- **No "sample" labels on the home page.** The owner asked for them to go. Names, sums and times there are invented; the supporting pages keep their labels, and nothing on the page claims to be a customer.
- **Seven answers the product can give today.** Debt, who has the car, fuel receipts, repairs, driving hours, where leads came from, who changed a payment. Advertising return, GPS, automatic imports and online payment are not claimed.
- **The trial form asks for three things:** name, phone and school. City, branch count and student count are asked in the call.
- **Self-hosted fonts.** Manrope and JetBrains Mono are served from `public/fonts`. `next/font/google` failed builds at random when Google returned addresses Next 16.3 could not parse (vercel/next.js#99114).

Cost: the page is about fifteen desktop screens long, and the particle scene needs WebGL2. The static version carries the same content.

This decision applies to `automaktab-web` only.
