import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BRANCH_REVENUE, REVENUE } from "@/content/home-records";
import { FLIGHT, type Flow } from "./flow";
import { FRAGMENT, VERTEX } from "./shaders";

/**
 * Scroll position inside the stage, in screens, against the view it shows: 0 scattered, 1 the threads,
 * 2 the figure, 3 the ten payments (passed through without a stop), 4 the three branches.
 */
const KEYS = [[-0.8, 0], [-0.05, 1], [0.62, 1], [0.95, 2], [1.2, 2], [1.7, 4], [99, 4]];

/** Numbers kept for each grain: four places, two seeds, its thread and where on the thread it starts. */
const STRIDE = 12;

const UNIFORMS = [
  "uRes", "uT", "uDpr", "uGrow", "uPointer", "uTime", "uFront", "uTurn", "uThreads", "uSpan", "uWide", "uHub", "uSrc", "uRow",
] as const;

interface Threads {
  turn: number;
  threads: number;
  row: number[];
  src: number;
  span: [number, number];
  hub: [number, number, number];
  wide: [number, number];
}

interface Spot {
  view: number;
  x: number;
  y: number;
  w: number;
  h: number;
  label: HTMLElement;
}

/** A small seeded generator, so every load draws the same field. */
function seeded(start: number) {
  let seed = start;
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function viewAt(position: number) {
  for (let i = 1; i < KEYS.length; i += 1) {
    if (position <= KEYS[i][0]) {
      const [fromAt, fromView] = KEYS[i - 1];
      const [toAt, toView] = KEYS[i];
      const part = Math.max(0, (position - fromAt) / (toAt - fromAt));
      return fromView + (toView - fromView) * part;
    }
  }
  return 4;
}

/** Opacity that rises between a and b and falls between c and d. */
function fade(value: number, a: number, b: number, c: number, d: number) {
  const up = Math.min(1, Math.max(0, (value - a) / (b - a)));
  const down = Math.min(1, Math.max(0, (d - value) / (d - c)));
  return Math.min(up, down);
}

/** Draws the figure once in 2D and lists every inked pixel of it. */
function inkPixels(text: string, width: number, height: number) {
  const w = Math.max(8, Math.floor(width));
  const h = Math.max(8, Math.floor(height));
  const board = document.createElement("canvas");
  board.width = w;
  board.height = h;
  const list: number[] = [];
  const pen = board.getContext("2d", { willReadFrequently: true });
  if (!pen) return { list, width: w, bottom: h };
  pen.font = "600 100px Manrope, system-ui, sans-serif";
  const size = Math.min(w / Math.max(1, pen.measureText(text).width) * 100, h / 0.74);
  const baseline = (h - size * 0.74) / 2 + size * 0.73;
  pen.font = `600 ${size}px Manrope, system-ui, sans-serif`;
  pen.fillText(text, 0, baseline);
  const data = pen.getImageData(0, 0, w, h).data;
  for (let k = 3, n = 0; k < data.length; k += 4, n += 1) if (data[k] > 110) list.push(n);
  return { list, width: w, bottom: baseline };
}

/** Orders grain numbers by one coordinate. The key and the number share one float, so the native sort does the work. */
function ranked(numbers: Uint32Array, points: Float32Array, offset: number) {
  const packed = new Float64Array(numbers.length);
  for (let i = 0; i < numbers.length; i += 1) packed[i] = Math.round(points[numbers[i] * STRIDE + offset] * 8) * 262144 + numbers[i];
  packed.sort();
  const out = new Uint32Array(numbers.length);
  for (let j = 0; j < packed.length; j += 1) out[j] = packed[j] % 262144;
  return out;
}

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/**
 * The money stage: one field of grains, each worth a fixed sum, that forms the threads, the day's figure and the
 * branches. It redraws only when something changes. Without WebGL 2 the plain cards stay and nothing is returned.
 */
export function startGrains(stage: HTMLElement, flow: Flow, figure: { full: string; millions: string }) {
  const pin = stage.querySelector<HTMLElement>(".stage-pin")!;
  const canvas = stage.querySelector<HTMLCanvasElement>(".grains")!;
  const copy = stage.querySelector<HTMLElement>(".stage-copy")!;
  const says = Array.from(stage.querySelectorAll<HTMLElement>(".say"));
  const ui = stage.querySelector<HTMLElement>(".stage-ui")!;
  const cap = ui.querySelector<HTMLElement>(".cap")!;
  const heads = Array.from(ui.querySelectorAll<HTMLElement>(".head"));
  const entry = flow.panel.querySelector<HTMLElement>(".flow-in")!;
  const record = flow.panel.querySelector<HTMLElement>(".flow-rec")!;
  const hub = flow.panel.querySelector<HTMLElement>(".flow-hub")!;
  const card = flow.panel.querySelector<HTMLElement>(".flow-rows")!;

  const context = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
  const program = context && createProgram(context);
  if (!context || !program) return undefined;
  const gl = context;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  for (let place = 0; place < STRIDE / 2; place += 1) {
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, 2, gl.FLOAT, false, STRIDE * 4, place * 8);
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const uniform = {} as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
  for (const name of UNIFORMS) uniform[name] = gl.getUniformLocation(program, name);

  let strung: Threads | null = null;
  let clock = 0;
  let last = 0;
  let count = 0;
  let size = { w: 0, h: 0, dpr: 1 };
  let shown = 0;
  let target = 0;
  let fresh = true;
  let queued = 0;
  let near = false;
  let active = true;
  let spots: Spot[] = [];
  let lit: HTMLElement | null = null;
  const pointer = { x: -999, y: -999, tx: -999, ty: -999, force: 0, want: 0 };

  /**
   * Places the record, the logo and the card, and works out where the threads start, knot and end.
   * Below 1024px the same drawing runs downwards.
   */
  function stringUp(left: number, width: number, top: number, bottom: number, threads: number): Threads {
    entry.style.left = `${left}px`;
    if (size.w < 1024) {
      entry.style.right = `${left}px`;
      entry.style.top = `${top}px`;
      card.style.left = `${left}px`;
      card.style.right = `${left}px`;
      const from = top + entry.offsetHeight;
      const to = bottom - card.offsetHeight;
      card.style.top = `${to}px`;
      const src = left + width / 2;
      hub.style.left = `${src}px`;
      hub.style.top = `${(from + to) / 2}px`;
      return {
        turn: 1,
        threads,
        row: [0, 1, 2, 3].map((index) => left + width * (index + 0.5) / 4),
        src,
        span: [from + 2, to + 2],
        hub: [(from + to) / 2, src, Math.min(width * 0.27, (to - from) * 0.36)],
        wide: [width * 0.36, 5],
      };
    }
    const middle = (top + bottom) / 2;
    const cardLeft = left + width - card.offsetWidth;
    const start = left + entry.offsetWidth;
    const knot = start + (cardLeft - start) * 0.47;
    entry.style.right = "";
    entry.style.top = `${middle - record.offsetTop - record.offsetHeight / 2}px`;
    card.style.right = "";
    card.style.left = `${cardLeft}px`;
    card.style.top = `${middle - card.offsetHeight / 2}px`;
    hub.style.left = `${knot}px`;
    hub.style.top = `${middle}px`;
    return {
      turn: 0,
      threads,
      row: (Array.from(card.children) as HTMLElement[]).map((row) => middle - card.offsetHeight / 2 + row.offsetTop + row.offsetHeight / 2),
      src: middle,
      span: [start + 2, cardLeft + 2],
      hub: [knot, middle, Math.min((bottom - top) * 0.36, (cardLeft - start) * 0.33)],
      wide: [record.offsetHeight * 0.36, 6],
    };
  }

  /** Lays the views out for the current size and loads them into the buffer. */
  function build() {
    const W = pin.clientWidth;
    const H = pin.clientHeight;
    if (!active || !near || !W || !H) return;
    const narrow = W < 760;
    const worth = narrow ? 400 : 100;
    const rand = seeded(7);
    const pinBox = pin.getBoundingClientRect();
    const copyBox = copy.getBoundingClientRect();
    const left = copyBox.left - pinBox.left;
    const width = copyBox.width;
    const top = copyBox.top - pinBox.top + Math.max(...says.map((say) => say.offsetHeight)) + (narrow ? 20 : 36);
    const bottom = H - (narrow ? 48 : 64);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const threads = narrow ? 96 : 240;

    count = REVENUE / worth;
    size = { w: W, h: H, dpr };
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    strung = stringUp(left, width, top, bottom, threads);

    const points = new Float32Array(count * STRIDE);
    const ink = inkPixels(narrow ? figure.millions : figure.full, width, bottom - top - 32);
    for (let i = 0; i < count; i += 1) {
      const place = Math.floor((i + rand()) * ink.list.length / count);
      const at = ink.list.length ? ink.list[Math.min(ink.list.length - 1, place)] : Math.floor(rand() * ink.width * 40);
      const o = i * STRIDE;
      points[o] = (rand() * 1.3 - 0.15) * W;
      points[o + 1] = (rand() * 1.4 - 0.2) * H;
      points[o + 2] = left + at % ink.width + rand();
      points[o + 3] = top + Math.floor(at / ink.width) + rand();
      points[o + 8] = rand();
      points[o + 9] = rand();
      points[o + 10] = i % threads;
      points[o + 11] = (Math.floor(i / threads) + rand() * 0.5) / (count / threads);
    }
    cap.querySelector("span")!.hidden = !narrow;
    cap.style.left = `${left}px`;
    cap.style.top = `${top + ink.bottom + 14}px`;

    const headRoom = 26;
    const footRoom = narrow ? 24 : 44;
    const between = narrow ? 12 : 26;
    const gap = narrow ? 6 : 20;
    const thick = Math.min(narrow ? 88 : 80, Math.max(30, (bottom - top - 3 * (headRoom + footRoom) - 2 * between) / 3));
    const rowHeight = headRoom + thick + footRoom;
    const start = top + Math.max(0, (bottom - top - 3 * rowHeight - 2 * between) / 2);
    const largest = BRANCH_REVENUE[0];
    const gaps = (largest.amounts.length - 1) * gap;
    const scale = (width - gaps) / largest.sum;
    const wide = width / (width - gaps);
    const all = new Uint32Array(count);
    for (let n = 0; n < count; n += 1) all[n] = n;
    const byHeight = ranked(all, points, 3);
    let taken = 0;
    spots = [];

    BRANCH_REVENUE.forEach((branch, index) => {
      const share = branch.sum / worth;
      const slice = ranked(byHeight.subarray(taken, taken + share), points, 2);
      const rowTop = start + index * (rowHeight + between) + headRoom;
      let open = left;
      let shut = left;
      let used = 0;
      taken += share;
      heads[index].style.left = `${left}px`;
      heads[index].style.top = `${rowTop - headRoom}px`;
      spots.push({ view: 4, x: left, y: rowTop, w: branch.sum * scale * wide, h: thick, label: heads[index] });

      for (const amount of branch.amounts) {
        const grains = amount / worth;
        const span = amount * scale;
        const lanes = Math.max(1, Math.round(Math.sqrt(grains * thick / span)));
        for (let g = 0; g < grains; g += 1) {
          const id = slice[used + g] * STRIDE;
          const along = (g + rand()) / grains * span;
          const down = rowTop + (g * 7919 % lanes + rand()) / lanes * thick;
          points[id + 4] = open + along;
          points[id + 5] = down;
          points[id + 6] = left + (shut - left + along) * wide;
          points[id + 7] = down;
        }
        used += grains;
        open += span + gap;
        shut += span;
      }
    });

    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
    fresh = true;
    ask();
  }

  /** Marks the label of the branch the pointer is on. */
  function light() {
    const hit = spots.find((spot) => pointer.want
      && Math.abs(shown - spot.view) <= 0.3
      && pointer.tx >= spot.x && pointer.tx <= spot.x + spot.w
      && pointer.ty >= spot.y && pointer.ty <= spot.y + spot.h)?.label ?? null;
    if (hit === lit) return;
    lit?.classList.remove("hot");
    hit?.classList.add("hot");
    lit = hit;
  }

  function ask() {
    if (queued || !active) return;
    queued = requestAnimationFrame(frame);
  }

  function draw(threads: Threads, now: number) {
    const sent = flow.sentAt();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uniform.uRes, size.w, size.h);
    gl.uniform1f(uniform.uT, shown);
    gl.uniform1f(uniform.uDpr, size.dpr);
    gl.uniform1f(uniform.uGrow, 1 + 0.22 * Math.min(1, Math.max(0, shown - 2)));
    gl.uniform3f(uniform.uPointer, pointer.x, pointer.y, pointer.force);
    gl.uniform1f(uniform.uTime, clock);
    gl.uniform1f(uniform.uFront, sent ? Math.min(1.4, (now - sent) / FLIGHT) : -1);
    gl.uniform1f(uniform.uTurn, threads.turn);
    gl.uniform1f(uniform.uThreads, threads.threads);
    gl.uniform2f(uniform.uSpan, ...threads.span);
    gl.uniform2f(uniform.uWide, ...threads.wide);
    gl.uniform3f(uniform.uHub, ...threads.hub);
    gl.uniform1f(uniform.uSrc, threads.src);
    gl.uniform1fv(uniform.uRow, threads.row);
    gl.drawArrays(gl.POINTS, 0, count);
  }

  /** One redraw: follows the scroll, eases towards it, and stops asking once nothing moves. */
  function frame(now: number) {
    queued = 0;
    const box = stage.getBoundingClientRect();
    const visible = box.bottom > 0 && box.top < window.innerHeight;
    target = viewAt(-box.top / (pin.offsetHeight || 1));
    const strands = shown > 0.02 && shown < 1.98;
    if (strands && last) clock += Math.min(0.05, (now - last) / 1000);
    last = now;
    const first = fresh;
    if (fresh) shown = target;
    fresh = false;
    shown += (target - shown) * 0.16;
    if (Math.abs(target - shown) < 0.0006) shown = target;
    pointer.x += (pointer.tx - pointer.x) * 0.22;
    pointer.y += (pointer.ty - pointer.y) * 0.22;
    pointer.force += (pointer.want - pointer.force) * 0.12;
    if (Math.abs(pointer.want - pointer.force) < 0.004) pointer.force = pointer.want;

    if ((first || visible) && count && strung) {
      draw(strung, now);
      flow.panel.style.opacity = fade(shown, 0.6, 0.95, 1.08, 1.35).toFixed(3);
      flow.show(shown > 0.7 && shown < 1.3);
      ui.style.setProperty("--cap", fade(shown, 1.8, 2, 2.12, 2.4).toFixed(3));
      ui.style.setProperty("--head", fade(shown, 2.75, 3, 9, 10).toFixed(3));
      ui.style.setProperty("--sum", fade(shown, 3.7, 4, 9, 10).toFixed(3));
      says[0].classList.toggle("on", shown > 0.6 && shown < 1.3);
      says[1].classList.toggle("on", shown > 1.82 && shown < 3.5);
      says[2].classList.toggle("on", shown >= 3.5);
      light();
    } else {
      shown = target;
      flow.show(false);
    }

    const moving = shown !== target || pointer.force !== pointer.want
      || Math.abs(pointer.tx - pointer.x) > 0.3 || Math.abs(pointer.ty - pointer.y) > 0.3;
    if (moving || (strands && visible)) ask();
  }

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    const box = pin.getBoundingClientRect();
    pointer.tx = event.clientX - box.left;
    pointer.ty = event.clientY - box.top;
    if (pointer.force === 0 && pointer.want === 0) {
      pointer.x = pointer.tx;
      pointer.y = pointer.ty;
    }
    pointer.want = 1;
    ask();
  }

  function onPointerLeave() {
    pointer.want = 0;
    ask();
  }

  /** The browser took the graphics memory back: show the plain cards instead. */
  function onLost() {
    stop();
    ScrollTrigger.refresh();
  }

  /** The field is only worth computing once the visitor is within a screen and a half of it. */
  const approach = new IntersectionObserver((entries) => {
    if (!entries.some((item) => item.isIntersecting)) return;
    near = true;
    approach.disconnect();
    const font = document.fonts.load("600 100px Manrope", figure.full);
    const patience = new Promise((done) => { window.setTimeout(done, 1500); });
    Promise.race([font, patience]).then(build, build);
  }, { rootMargin: "150% 0px" });
  const resize = new ResizeObserver(build);

  function stop() {
    if (!active) return;
    active = false;
    cancelAnimationFrame(queued);
    approach.disconnect();
    resize.disconnect();
    window.removeEventListener("scroll", ask);
    pin.removeEventListener("pointermove", onPointerMove);
    pin.removeEventListener("pointerleave", onPointerLeave);
    canvas.removeEventListener("webglcontextlost", onLost);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    stage.classList.remove("has-grains");
    lit?.classList.remove("hot");
    flow.show(false);
    for (const element of [flow.panel, entry, card, hub, cap, ui, ...heads]) element.removeAttribute("style");
  }

  stage.classList.add("has-grains");
  approach.observe(stage);
  resize.observe(pin);
  window.addEventListener("scroll", ask, { passive: true });
  pin.addEventListener("pointermove", onPointerMove);
  pin.addEventListener("pointerleave", onPointerLeave);
  canvas.addEventListener("webglcontextlost", onLost);
  return stop;
}
