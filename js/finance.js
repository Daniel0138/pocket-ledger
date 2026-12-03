/* Recurring items, savings goals and the financial health score. */
import { t, locale } from "./i18n.js";

export const oneDecimal = (v) => new Intl.NumberFormat(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v);
import {
  store, uid, today, addDays, addMonths, daysIn, pad, parseISO, sum, inRange, incomeInRange,
  goalSaved, DEBT, money, startOfWeek, weekdayName, fmtDate,
} from "./store.js";

/* ---------------- recurring ---------------- */

/* The n-th occurrence date of a rule (n = 0 is the start date). */
function occurrence(rule, n) {
  if (rule.freq === "weekly") return addDays(rule.startDate, 7 * n);
  const step = rule.freq === "yearly" ? 12 * n : n;
  const m = addMonths(rule.startDate.slice(0, 7), step);
  const day = Math.min(Number(rule.startDate.slice(8, 10)), daysIn(m));
  return `${m}-${pad(day)}`;
}

/* Dates after `after` (exclusive, "" = from the start) up to `upTo` (inclusive). */
export function datesBetween(rule, after, upTo) {
  const out = [];
  for (let n = 0; n < 2000; n++) {
    const d = occurrence(rule, n);
    if (d > upTo) break;
    if (!after || d > after) out.push(d);
  }
  return out;
}

export function nextDue(rule) {
  const from = rule.lastRun && rule.lastRun >= today() ? rule.lastRun : addDays(today(), -1);
  for (let n = 0; n < 2000; n++) {
    const d = occurrence(rule, n);
    if (d > from) return d;
  }
  return "";
}

/* Add any recurring items that have come due. Returns how many were added. */
export function runRecurring() {
  const d = store.data;
  const now = today();
  let added = 0;
  d.recurring.forEach((r) => {
    const dates = datesBetween(r, r.lastRun, now);
    dates.forEach((date) => {
      const base = { id: uid(), cents: r.cents, note: r.note, date, createdAt: Date.now() + added, recurringId: r.id };
      if (r.type === "income") d.income.push({ ...base, source: r.source || "other" });
      else d.expenses.push({ ...base, categoryId: r.categoryId, method: r.method });
      added += 1;
    });
    if (dates.length) r.lastRun = dates[dates.length - 1];
  });
  return added;
}

/* Monthly cost of all recurring expenses (weekly x 52/12, yearly / 12). */
export function recurringMonthly(type) {
  return Math.round(store.data.recurring.filter((r) => r.type === type).reduce((s, r) => {
    if (r.freq === "weekly") return s + (r.cents * 52) / 12;
    if (r.freq === "yearly") return s + r.cents / 12;
    return s + r.cents;
  }, 0));
}

/* ---------------- goals ---------------- */

export function monthsUntil(iso) {
  const a = parseISO(today());
  const b = parseISO(iso);
  return (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
}

/* How much to put aside each month to reach the goal by its deadline (or null). */
export function goalMonthlyNeed(g) {
  const left = g.targetCents - goalSaved(g);
  if (left <= 0 || !g.deadline) return null;
  const months = Math.max(1, monthsUntil(g.deadline));
  return Math.ceil(left / months);
}

/* Average monthly spending over the last 90 days (or over the days we have, if fewer). */
export function avgMonthlySpending() {
  const d = store.data;
  if (!d.expenses.length) return 0;
  const from = addDays(today(), -89);
  const first = d.expenses.reduce((a, x) => (x.date < a ? x.date : a), today());
  const start = first > from ? first : from;
  const days = Math.max(30, Math.round((parseISO(today()) - parseISO(start)) / 864e5) + 1);
  return Math.round((sum(inRange(start, today())) / days) * 30.44);
}

export const emergencySaved = () => store.data.goals.filter((g) => g.emergency).reduce((s, g) => s + goalSaved(g), 0);

/* ---------------- health score ---------------- */

const clamp01 = (v) => Math.max(0, Math.min(1, v));
/* 20 points at `best` or better, 0 at `worst` or worse, straight line between. */
function points(value, best, worst) {
  return Math.round(20 * clamp01((value - worst) / (best - worst)) * 10) / 10;
}

export function healthScore() {
  const d = store.data;
  const end = today();
  const start = addDays(end, -89);
  const income = sum(incomeInRange(start, end));
  const spending = sum(inRange(start, end));
  const debt = sum(inRange(start, end).filter((x) => x.categoryId === DEBT));
  const pct = (v) => `${Math.round(v * 100)}%`;
  const factors = [];

  // 1. savings rate
  if (income > 0) {
    const rate = (income - spending) / income;
    const p = points(rate, 0.2, 0);
    factors.push({
      key: "savings", points: p,
      value: rate >= 0 ? t("health.savings.value", { pct: pct(rate) }) : t("health.savings.negative", { amount: money(spending - income) }),
      tip: t(p >= 20 ? "health.savings.tipGood" : p >= 10 ? "health.savings.tipOk" : "health.savings.tipLow"),
    });
  } else {
    factors.push({ key: "savings", points: null, tip: t("health.needIncome") });
  }

  // 2. debt-to-income
  if (income > 0) {
    const dti = debt / income;
    const p = points(dti, 0.1, 0.5);
    factors.push({
      key: "debt", points: p,
      value: debt ? t("health.debt.value", { pct: pct(dti) }) : t("health.debt.none"),
      tip: t(dti <= 0.1 ? "health.debt.tipGood" : dti <= 0.36 ? "health.debt.tipOk" : "health.debt.tipHigh"),
    });
  } else {
    factors.push({ key: "debt", points: null, tip: t("health.needIncome") });
  }

  // 3. budget adherence: monthly budget and category budgets, last 3 months (current month prorated)
  const ratios = [];
  const cur = end.slice(0, 7);
  for (let i = 0; i < 3; i++) {
    const m = addMonths(cur, -i);
    const items = d.expenses.filter((x) => x.date.slice(0, 7) === m);
    if (!items.length && i > 0) continue;
    const share = i === 0 ? Number(end.slice(8, 10)) / daysIn(m) : 1;
    if (d.settings.budgetCents > 0) ratios.push(sum(items) / (d.settings.budgetCents * share));
    d.categories.filter((c) => c.budgetCents > 0).forEach((c) => {
      ratios.push(sum(items.filter((x) => x.categoryId === c.id)) / (c.budgetCents * share));
    });
  }
  if (ratios.length) {
    const avgPts = ratios.reduce((s, r) => s + points(r, 1, 1.25), 0) / ratios.length;
    const within = ratios.filter((r) => r <= 1).length;
    const p = Math.round(avgPts * 10) / 10;
    factors.push({
      key: "budget", points: p,
      value: t("health.budget.value", { n: within, total: ratios.length }),
      tip: t(p >= 16 ? "health.budget.tipGood" : "health.budget.tipLow"),
    });
  } else {
    factors.push({ key: "budget", points: null, tip: t("health.needBudget") });
  }

  // 4. emergency fund coverage
  const monthly = avgMonthlySpending();
  const target = d.settings.emergencyMonths;
  if (d.goals.some((g) => g.emergency) && monthly > 0) {
    const months = emergencySaved() / monthly;
    const p = points(months, target, 0);
    factors.push({
      key: "emergency", points: p,
      value: t("health.emergency.value", { n: oneDecimal(months), target }),
      tip: p >= 20 ? t("health.emergency.tipGood") : t("health.emergency.tipLow", { amount: money(Math.max(0, monthly * target - emergencySaved())) }),
    });
  } else {
    factors.push({ key: "emergency", points: null, tip: t(monthly > 0 ? "health.needEmergency" : "health.needExpenses") });
  }

  // 5. spending consistency: last 6 full months, or last 8 full weeks for newer users
  const months = [...Array(6)].map((_, i) => addMonths(cur, -1 - i));
  let totals = months.map((m) => sum(d.expenses.filter((x) => x.date.slice(0, 7) === m))).filter((v) => v > 0);
  let best = 0.1;
  let worst = 0.6;
  let unit = "months";
  if (totals.length < 3) {
    const thisWeek = startOfWeek(end, d.settings.weekStart);
    totals = [...Array(8)].map((_, i) => {
      const w = addDays(thisWeek, -7 * (i + 1));
      return sum(inRange(w, addDays(w, 6)));
    }).filter((v) => v > 0);
    best = 0.25;
    worst = 1;
    unit = "weeks";
  }
  if (totals.length >= 3) {
    const mean = totals.reduce((a, b) => a + b, 0) / totals.length;
    const sd = Math.sqrt(totals.reduce((a, b) => a + (b - mean) ** 2, 0) / totals.length);
    const cv = sd / mean;
    const p = points(cv, best, worst);
    factors.push({
      key: "consistency", points: p,
      value: t(unit === "months" ? "health.consistency.valueMonths" : "health.consistency.valueWeeks", { pct: pct(cv), n: totals.length }),
      tip: t(p >= 14 ? "health.consistency.tipGood" : "health.consistency.tipLow"),
    });
  } else {
    factors.push({ key: "consistency", points: null, tip: t("health.needHistory") });
  }

  const scored = factors.filter((f) => f.points != null);
  const score = scored.length >= 2 ? Math.round((scored.reduce((s, f) => s + f.points, 0) / (20 * scored.length)) * 100) : null;
  const level = score == null ? null : score >= 80 ? "excellent" : score >= 60 ? "good" : score >= 40 ? "fair" : "low";
  return { score, level, factors, counted: scored.length };
}

/* Dates and labels for the UI. */
export function freqLabel(rule) {
  const d = parseISO(rule.startDate);
  if (rule.freq === "weekly") return t("rec.everyWeek", { day: weekdayName(d.getDay()) });
  if (rule.freq === "yearly") return t("rec.everyYear", { date: fmtDate(rule.startDate, { day: "numeric", month: "long" }) });
  return t("rec.everyMonth", { day: d.getDate() });
}
