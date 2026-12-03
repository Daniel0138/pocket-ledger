/* Plain-language highlights about a month of spending. */
import { t } from "./i18n.js";
import {
  store, inMonth, sum, byCategory, category, catName, money, fmtDate, monthName,
  addMonths, daysIn, today, dayOfMonth, parseISO, weekdayName,
} from "./store.js";

/**
 * Returns [{kind, tone, title, detail}] ordered by usefulness.
 * tone: "neutral" | "good" | "warn" | "bad"
 */
export function monthInsights(m) {
  const items = inMonth(m);
  if (!items.length) return [];
  const out = [];
  const total = sum(items);
  const isCurrent = m === today().slice(0, 7);
  const days = daysIn(m);
  const dayNow = isCurrent ? dayOfMonth(today()) : days;
  const budget = store.data.settings.budgetCents;

  // 1. pace for the month in progress
  if (isCurrent && dayNow >= 3 && dayNow < days) {
    const projected = Math.round((total / dayNow) * days);
    let tone = "neutral";
    let detail = t("ins.pace.detail", { amount: money(projected) });
    if (budget > 0) {
      const diff = budget - projected;
      tone = diff >= 0 ? "good" : "bad";
      detail += " " + t(diff >= 0 ? "ins.pace.under" : "ins.pace.over", { amount: money(Math.abs(diff)) });
    }
    out.push({ kind: "pace", tone, title: t("ins.pace.title"), detail });
  }

  // 2. category budgets that need attention
  const spentBy = new Map(byCategory(items));
  const hot = store.data.categories
    .filter((c) => c.budgetCents > 0)
    .map((c) => ({ c, pct: Math.round(((spentBy.get(c.id) || 0) / c.budgetCents) * 100) }))
    .filter((x) => x.pct >= 80)
    .sort((a, b) => b.pct - a.pct);
  if (hot.length) {
    out.push({
      kind: "catBudget",
      tone: hot[0].pct > 100 ? "bad" : "warn",
      title: t("ins.catBudget.title"),
      detail: hot.slice(0, 2).map((x) => t(x.pct > 100 ? "ins.catBudget.over" : "ins.catBudget.near",
        { cat: catName(x.c), pct: x.pct })).join(" "),
    });
  }

  // 3. biggest single expense
  const biggest = items.reduce((a, b) => (b.cents > a.cents ? b : a));
  out.push({
    kind: "biggest", tone: "neutral", title: t("ins.biggest.title"),
    detail: t("ins.biggest.detail", {
      what: biggest.note || catName(category(biggest.categoryId)),
      amount: money(biggest.cents),
      date: fmtDate(biggest.date, { day: "numeric", month: "short" }),
    }),
  });

  // 4. top category
  const cats = byCategory(items);
  if (cats.length > 1) {
    const [id, cents] = cats[0];
    out.push({
      kind: "topCat", tone: "neutral", title: t("ins.topCat.title"),
      detail: t("ins.topCat.detail", { cat: catName(category(id)), pct: Math.round((cents / total) * 100), amount: money(cents) }),
    });
  }

  // 5. biggest change against the previous month (same point in time for the current month)
  const prevM = addMonths(m, -1);
  const prevItems = inMonth(prevM).filter((x) => !isCurrent || dayOfMonth(x.date) <= dayNow);
  if (prevItems.length) {
    const prevBy = new Map(byCategory(prevItems));
    const ids = new Set([...spentBy.keys(), ...prevBy.keys()]);
    let best = null;
    ids.forEach((id) => {
      const d = (spentBy.get(id) || 0) - (prevBy.get(id) || 0);
      if (!best || Math.abs(d) > Math.abs(best.d)) best = { id, d };
    });
    if (best && Math.abs(best.d) >= 100) {
      out.push({
        kind: "change", tone: best.d > 0 ? "warn" : "good",
        title: t("ins.change.title", { month: monthName(prevM, { month: "long" }) }),
        detail: t(best.d > 0 ? "ins.change.more" : "ins.change.less", { cat: catName(category(best.id)), amount: money(Math.abs(best.d)) }),
      });
    }
  }

  // 6. most frequent purchase (same note at least 3 times)
  const notes = new Map();
  items.forEach((x) => {
    const k = x.note.trim().toLowerCase();
    if (!k) return;
    const e = notes.get(k) || { label: x.note.trim(), n: 0, cents: 0 };
    e.n += 1;
    e.cents += x.cents;
    notes.set(k, e);
  });
  const frequent = [...notes.values()].sort((a, b) => b.n - a.n || b.cents - a.cents)[0];
  if (frequent && frequent.n >= 3) {
    out.push({
      kind: "frequent", tone: "neutral", title: t("ins.frequent.title"),
      detail: t("ins.frequent.detail", { what: frequent.label, n: frequent.n, amount: money(frequent.cents) }),
    });
  }

  // 7. heaviest day of the week
  if (items.length >= 5) {
    const byDow = new Array(7).fill(0);
    items.forEach((x) => { byDow[parseISO(x.date).getDay()] += x.cents; });
    const dow = byDow.indexOf(Math.max(...byDow));
    out.push({
      kind: "weekday", tone: "neutral", title: t("ins.weekday.title"),
      detail: t("ins.weekday.detail", { day: weekdayName(dow), amount: money(byDow[dow]), pct: Math.round((byDow[dow] / total) * 100) }),
    });
  }

  // 8. no-spend days
  const spentDays = new Set(items.filter((x) => dayOfMonth(x.date) <= dayNow).map((x) => x.date));
  const free = dayNow - spentDays.size;
  if (free > 0) {
    out.push({
      kind: "noSpend", tone: "good", title: t("ins.noSpend.title"),
      detail: t(isCurrent ? "ins.noSpend.soFar" : "ins.noSpend.month", { n: free, days: dayNow }),
    });
  }

  return out;
}
