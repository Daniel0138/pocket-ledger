/* Small hand-drawn SVG charts: a bar chart with tap/hover readout, and mini bars for trends. */
import { moneyCompact } from "./store.js";

const NS = "http://www.w3.org/2000/svg";
function svgEl(tag, attrs = {}) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

function niceMax(v) {
  if (v <= 0) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / exp;
  const step = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return step * exp;
}

/* A bar with 4px rounded top corners, anchored flat on the baseline. */
function barPath(x, base, w, h) {
  const r = Math.min(4, w / 2, h);
  return `M${x},${base}V${base - h + r}Q${x},${base - h} ${x + r},${base - h}` +
    `H${x + w - r}Q${x + w},${base - h} ${x + w},${base - h + r}V${base}Z`;
}

/**
 * Bar chart drawn into `host`, sized to its width.
 * opts.bars      [{label, title, value}] value in cents; label is the x tick ("" to hide)
 * opts.refLines  [{value, label, kind}] dashed reference lines (average, budget)
 * opts.readout   element that shows the tapped bar ("Tue 12 · $45.20")
 * opts.idleText  readout text when nothing is selected
 * opts.format    cents -> text for the readout
 * opts.selected  index to highlight at first (e.g. today), or -1
 * opts.height    px
 */
export function barChart(host, opts) {
  host.replaceChildren();
  const W = Math.max(240, Math.floor(host.clientWidth || 320));
  const H = opts.height || 170;
  const top = 20;
  const bottom = 22;
  const plotH = H - top - bottom;
  const base = top + plotH;
  const bars = opts.bars;
  const n = bars.length;
  const refLines = (opts.refLines || []).filter((r) => r.value > 0);
  const maxV = Math.max(0, ...bars.map((b) => b.value), ...refLines.map((r) => r.value));
  const yMax = niceMax(maxV);
  const y = (v) => base - (v / yMax) * plotH;
  const gap = n > 20 ? 2 : n > 10 ? 5 : 12;
  const bw = Math.max(2, (W - gap * (n - 1)) / n);

  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "chart", role: "img" });
  if (opts.ariaLabel) svg.setAttribute("aria-label", opts.ariaLabel);

  // recessive grid with two value ticks
  if (maxV > 0) {
    [0.5, 1].forEach((f) => {
      const yy = Math.round(y(yMax * f)) + 0.5;
      svg.append(svgEl("line", { x1: 0, x2: W, y1: yy, y2: yy, class: "grid" }));
      const tx = svgEl("text", { x: 0, y: yy - 5, class: "tick" });
      tx.textContent = moneyCompact(yMax * f);
      svg.append(tx);
    });
  }

  const marks = [];
  bars.forEach((b, i) => {
    const x = i * (bw + gap);
    const h = (b.value / yMax) * plotH;
    const p = svgEl("path", { d: b.value > 0 ? barPath(x, base, bw, Math.max(h, 2)) : "", class: "bar" });
    svg.append(p);
    marks.push(p);
    if (b.label) {
      const tx = svgEl("text", { x: x + bw / 2, y: H - 6, class: "tick", "text-anchor": "middle" });
      tx.textContent = b.label;
      svg.append(tx);
    }
  });

  svg.append(svgEl("line", { x1: 0, x2: W, y1: base + 0.5, y2: base + 0.5, class: "axis" }));

  refLines.forEach((r) => {
    const yy = Math.round(y(r.value)) + 0.5;
    svg.append(svgEl("line", { x1: 0, x2: W, y1: yy, y2: yy, class: `ref ${r.kind || ""}` }));
    const tx = svgEl("text", { x: W, y: yy - 5, class: "tick ref-label", "text-anchor": "end" });
    tx.textContent = r.label;
    svg.append(tx);
  });

  const readout = opts.readout;
  const format = opts.format || ((v) => String(v));
  let current = -1;
  function select(i) {
    current = i;
    marks.forEach((m, j) => m.classList.toggle("dim", i >= 0 && j !== i));
    if (!readout) return;
    if (i < 0) { readout.textContent = opts.idleText || ""; return; }
    readout.replaceChildren();
    const b = document.createElement("b");
    b.textContent = format(bars[i].value);
    readout.append(document.createTextNode(`${bars[i].title} · `), b);
  }

  // hit targets wider and taller than the marks
  bars.forEach((b, i) => {
    const x = i * (bw + gap) - gap / 2;
    const hit = svgEl("rect", { x, y: 0, width: bw + gap, height: H, class: "hit" });
    hit.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") select(i); });
    hit.addEventListener("click", () => select(i));
    svg.append(hit);
  });
  svg.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") select(opts.selected ?? -1); });

  host.append(svg);
  select(opts.selected ?? -1);
}

/* Tiny bars for a trend row (e.g. one category across 12 months). */
export function miniBars(values, color, highlight = -1) {
  const W = 96;
  const H = 28;
  const n = values.length;
  const gap = 2;
  const bw = (W - gap * (n - 1)) / n;
  const max = Math.max(1, ...values);
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "mini", "aria-hidden": "true" });
  values.forEach((v, i) => {
    const x = i * (bw + gap);
    if (v > 0) {
      const h = Math.max(2, (v / max) * (H - 2));
      svg.append(svgEl("path", { d: barPath(x, H, bw, h), fill: color, opacity: highlight < 0 || i === highlight ? 1 : 0.55 }));
    } else {
      svg.append(svgEl("rect", { x, y: H - 1.5, width: bw, height: 1.5, class: "mini-zero" }));
    }
  });
  return svg;
}
