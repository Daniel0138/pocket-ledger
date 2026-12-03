/* Pocket Ledger: screens, forms and wiring. */
import { t, setLang, applyStatic, LANGS } from "./i18n.js";
import * as S from "./store.js";
import { barChart, miniBars } from "./charts.js";
import { monthInsights } from "./insights.js";

const APP_VERSION = "2.0.0";
const VIEWS = ["home", "expenses", "reports", "settings"];
const $ = (id) => document.getElementById(id);

/* Small DOM builder. Text always goes in as text, never as HTML. */
function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === "class") e.className = v;
    else if (k === "text") e.textContent = v;
    else if (k === "style") e.style.cssText = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const c of kids.flat()) {
    if (c == null || c === false) continue;
    e.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return e;
}

const ICONS = {
  chevL: "M15 5l-7 7 7 7", chevR: "M9 5l7 7-7 7", plus: "M12 5v14M5 12h14", close: "M6 6l12 12M18 6L6 18",
  pace: "M4 18a8 8 0 1 1 16 0M12 18l4-6", target: "M12 3v3M12 18v3M3 12h3M18 12h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  biggest: "M12 4v16M6 10l6-6 6 6", topCat: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  change: "M3 17l6-6 4 4 8-8M15 7h6v6", frequent: "M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4M12 8v4l3 2",
  weekday: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", noSpend: "M5 12l4 4 10-10",
  catBudget: "M12 3l9 16H3zM12 10v4M12 17v.5",
};
function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
  p.setAttribute("d", ICONS[name] || ICONS.plus);
  svg.append(p);
  return svg;
}

/* ---------------- state ---------------- */

S.load();
const D = () => S.store.data;
setLang(D().settings.lang);
const prefs = S.loadPrefs();
const curMonth = () => S.today().slice(0, 7);
const ui = {
  view: "home",
  month: curMonth(),
  week: S.startOfWeek(S.today(), D().settings.weekStart),
  year: Number(S.today().slice(0, 4)),
  period: prefs.period || "month",
  search: "",
  filterCat: null,
  editingId: null,
  category: null,
  editingCatId: null,
  catFromExpense: false,
  catColor: "c1",
};

function persist() {
  if (S.save()) return true;
  toast(t("toast.saveFailed"));
  return false;
}

const plural = (n, one, many) => t(n === 1 ? one : many, { n });

/* ---------------- shared pieces ---------------- */

function compareText(now, before, label) {
  const pct = Math.round(((now - before) / before) * 100);
  if (pct === 0) return t("cmp.same", { label });
  return t(pct > 0 ? "cmp.more" : "cmp.less", { pct: Math.abs(pct), label });
}

function card(...kids) { return h("section", { class: "card" }, ...kids); }
function cardHead(title, action) {
  return h("div", { class: "card-head" }, h("h2", { text: title }), action || null);
}
function linkBtn(text, onclick) { return h("button", { class: "text-btn", type: "button", text, onclick }); }
function dot(color) { return h("span", { class: "dot", style: `background:${color}` }); }

function periodNav(label, onPrev, onNext, onLabel, labelAria) {
  return h("div", { class: "period-nav" },
    h("button", { class: "icon-btn", type: "button", "aria-label": t("nav.prev"), onclick: onPrev }, icon("chevL")),
    h("button", { class: "period-label", type: "button", text: label, "aria-label": labelAria || label, onclick: onLabel }),
    h("button", { class: "icon-btn", type: "button", "aria-label": t("nav.next"), onclick: onNext }, icon("chevR")));
}

function expenseRow(x) {
  const c = S.category(x.categoryId);
  return h("button", {
    class: "item", type: "button",
    "aria-label": t("aria.editExpense", { what: x.note || S.catName(c), amount: S.money(x.cents) }),
    onclick: () => openExpenseSheet(x),
  },
  dot(S.catColor(c)),
  h("span", { class: "what" },
    h("b", { text: x.note || S.catName(c) }),
    h("small", { text: `${S.catName(c)} · ${t(`method.${x.method}`)}` })),
  h("span", { class: "amt num", text: S.money(x.cents) }));
}

function dayGroups(list) {
  const frag = document.createDocumentFragment();
  const groups = new Map();
  list.forEach((x) => { if (!groups.has(x.date)) groups.set(x.date, []); groups.get(x.date).push(x); });
  groups.forEach((xs, date) => {
    const label = date === S.today() ? t("day.today")
      : date === S.addDays(S.today(), -1) ? t("day.yesterday")
        : S.fmtDate(date, { weekday: "short", day: "numeric", month: "short" });
    frag.append(h("div", { class: "day" },
      h("div", { class: "dayhead" }, h("span", { text: label }), h("span", { class: "num", text: S.money(S.sum(xs)) })),
      xs.map(expenseRow)));
  });
  return frag;
}

const newestFirst = (a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt;

/* Category breakdown: stacked bar + labelled rows, with per-category budgets when set. */
function categoryBreakdown(items, { withBudgets = false, onPick } = {}) {
  const total = S.sum(items);
  const spent = new Map(S.byCategory(items));
  let ids = [...spent.keys()];
  if (withBudgets) {
    D().categories.forEach((c) => { if (c.budgetCents > 0 && !spent.has(c.id)) ids.push(c.id); });
  }
  if (!ids.length) return [h("p", { class: "empty", text: t("cats.empty") })];

  const stack = h("div", { class: "stack", "aria-hidden": "true" });
  [...spent.entries()].forEach(([id, v]) => {
    stack.append(h("i", { style: `width:${(v / total) * 100}%;background:${S.catColorById(id)}` }));
  });

  const rows = h("div", { class: "cats" });
  ids.forEach((id) => {
    const c = S.category(id);
    const v = spent.get(id) || 0;
    const row = h("button", { class: "cat", type: "button", "aria-label": t("aria.showCategory", { cat: S.catName(c) }), onclick: () => onPick && onPick(id) },
      dot(S.catColor(c)),
      h("span", { class: "cat-name", text: S.catName(c) }),
      h("span", { class: "num", text: S.money(v) }),
      h("span", { class: "pct num", text: total ? `${Math.round((v / total) * 100)}%` : "" }));
    if (withBudgets && c.budgetCents > 0) {
      const pct = (v / c.budgetCents) * 100;
      const state = pct > 100 ? "over" : pct >= 80 ? "warn" : "";
      row.append(h("span", { class: "cat-budget" },
        h("span", { class: `budgetbar small ${state}` }, h("i", { style: `width:${Math.min(100, pct)}%` })),
        h("small", {
          class: state ? `status ${state}` : "",
          text: pct > 100 ? t("budget.catOver", { amount: S.money(v - c.budgetCents), budget: S.money(c.budgetCents) })
            : t("budget.catLeft", { amount: S.money(c.budgetCents - v), budget: S.money(c.budgetCents) }),
        })));
    }
    rows.append(row);
  });
  return [total ? stack : null, rows];
}

function insightList(list) {
  return h("ul", { class: "insights" }, list.map((x) => h("li", { class: `insight ${x.tone}` },
    h("span", { class: "insight-icon" }, icon(x.kind)),
    h("span", { class: "insight-text" },
      h("small", { text: x.title }),
      h("span", { text: x.detail })))));
}

function statGrid(stats) {
  return h("dl", { class: "stats" }, stats.map(([label, value, sub]) => h("div", { class: "stat" },
    h("dt", { text: label }),
    h("dd", {}, h("span", { class: "stat-value", text: value }), sub ? h("small", { text: sub }) : null))));
}

function goToExpenses(catId) {
  ui.filterCat = catId || null;
  ui.search = "";
  location.hash = "#expenses";
}

/* ---------------- app bar ---------------- */

function renderAppbar() {
  const bar = $("appbarIn");
  bar.replaceChildren();
  if (ui.view === "home" || ui.view === "expenses") {
    const isCur = ui.month === curMonth();
    bar.append(periodNav(S.monthName(ui.month),
      () => { ui.month = S.addMonths(ui.month, -1); renderAll(); },
      () => { ui.month = S.addMonths(ui.month, 1); renderAll(); },
      () => { ui.month = curMonth(); renderAll(); },
      isCur ? S.monthName(ui.month) : t("aria.backToThisMonth", { month: S.monthName(ui.month) })));
  } else {
    bar.append(h("h1", { class: "view-title", text: t(`tab.${ui.view}`) }));
  }
}

/* ---------------- Home ---------------- */

function renderHome() {
  const root = $("view-home");
  root.replaceChildren();
  const m = ui.month;
  const items = S.inMonth(m);
  const total = S.sum(items);
  const isCur = m === curMonth();
  const dayNow = S.dayOfMonth(S.today());

  if (!D().expenses.length) {
    root.append(h("section", { class: "card welcome" },
      h("h2", { text: t("welcome.title") }),
      h("p", { text: t("welcome.body") }),
      h("button", { class: "primary", type: "button", text: t("action.addExpense"), onclick: () => openExpenseSheet(null) })));
  }

  // summary
  const parts = [items.length ? plural(items.length, "count.one", "count.many") : t("count.none")];
  const prevM = S.addMonths(m, -1);
  const prevName = S.monthName(prevM, { month: "long" });
  if (total > 0) {
    const prevItems = S.inMonth(prevM).filter((x) => !isCur || S.dayOfMonth(x.date) <= dayNow);
    const prevTotal = S.sum(prevItems);
    if (prevTotal > 0) parts.push(compareText(total, prevTotal, isCur ? t("cmp.samePoint", { month: prevName }) : prevName));
  }
  const summary = h("section", { class: "card summary" },
    h("span", { class: "eyebrow", text: t("home.spentIn", { month: S.monthName(m, { month: "long" }) }) }),
    h("span", { class: "total num", text: S.money(total) }),
    h("span", { class: "sub", text: parts.join(" · ") }));

  const budget = D().settings.budgetCents;
  const bBox = h("div", { class: "budget" });
  if (budget > 0) {
    const left = budget - total;
    const pct = Math.min(100, (total / budget) * 100);
    const state = left < 0 ? "over" : pct >= 80 ? "warn" : "";
    bBox.append(
      h("div", { class: "budget-row" },
        h("span", { class: state ? `status ${state}` : "", text: left >= 0 ? t("budget.left", { amount: S.money(left), budget: S.money(budget) }) : t("budget.over", { amount: S.money(-left), budget: S.money(budget) }) }),
        linkBtn(t("action.change"), () => openSettingsAt("budget"))),
      h("div", { class: `budgetbar ${state}` }, h("i", { style: `width:${pct}%` })));
    if (isCur && left > 0) {
      const daysLeft = S.daysIn(m) - dayNow + 1;
      bBox.append(h("span", { class: "sub", text: t("budget.perDay", { amount: S.money(Math.floor(left / daysLeft)) }) }));
    }
  } else {
    bBox.append(h("div", { class: "budget-row" },
      h("span", { class: "sub", text: t("budget.none") }),
      linkBtn(t("action.setBudget"), () => openSettingsAt("budget"))));
  }
  summary.append(bBox);
  root.append(summary);

  // highlights
  if (items.length) {
    const ins = monthInsights(m);
    if (ins.length) {
      root.append(card(
        cardHead(t("home.highlights"), linkBtn(t("action.seeReports"), () => { ui.period = "month"; location.hash = "#reports"; })),
        insightList(ins.slice(0, 3))));
    }
  }

  // categories
  root.append(card(cardHead(t("home.whereItWent")), ...categoryBreakdown(items, { withBudgets: true, onPick: goToExpenses })));

  // recent
  const recent = [...items].sort(newestFirst).slice(0, 5);
  root.append(card(
    cardHead(t("home.recent"), items.length > 5 ? linkBtn(t("action.seeAll"), () => goToExpenses(null)) : null),
    recent.length ? dayGroups(recent) : h("p", { class: "empty", text: t("home.recentEmpty", { month: S.monthName(m, { month: "long" }) }) })));
}

/* ---------------- Expenses ---------------- */

function renderExpenses() {
  const root = $("view-expenses");
  root.replaceChildren();
  const items = S.inMonth(ui.month);
  const present = S.byCategory(items).map(([id]) => id);
  if (ui.filterCat && !present.includes(ui.filterCat)) present.unshift(ui.filterCat);

  const search = h("input", {
    id: "search", type: "search", placeholder: t("expenses.search"), "aria-label": t("expenses.search"),
    autocomplete: "off", value: ui.search,
  });
  search.value = ui.search;
  search.addEventListener("input", () => { ui.search = search.value; renderExpenseList(); });

  const chips = h("div", { class: "filter-chips", role: "group", "aria-label": t("expenses.filter") });
  const chip = (id, label, color) => h("button", {
    class: "chip", type: "button", "aria-pressed": String(ui.filterCat === id),
    onclick: () => { ui.filterCat = ui.filterCat === id && id ? null : id; renderExpenses(); },
  }, color ? dot(color) : null, label);
  chips.append(chip(null, t("expenses.all")));
  present.forEach((id) => chips.append(chip(id, S.catNameById(id), S.catColorById(id))));

  root.append(card(search, chips, h("p", { class: "sub", id: "listSummary" }), h("div", { id: "expenseList" })));
  renderExpenseList();
}

function renderExpenseList() {
  const box = $("expenseList");
  if (!box) return;
  box.replaceChildren();
  const q = ui.search.trim().toLowerCase();
  const list = S.inMonth(ui.month)
    .filter((x) => !ui.filterCat || x.categoryId === ui.filterCat)
    .filter((x) => !q || x.note.toLowerCase().includes(q) || S.catNameById(x.categoryId).toLowerCase().includes(q)
      || t(`method.${x.method}`).toLowerCase().includes(q))
    .sort(newestFirst);
  $("listSummary").textContent = list.length ? `${plural(list.length, "count.one", "count.many")} · ${S.money(S.sum(list))}` : "";
  if (!list.length) {
    const monthL = S.monthName(ui.month, { month: "long" });
    box.append(h("p", { class: "empty", text: q || ui.filterCat ? t("expenses.noMatch", { month: monthL })
      : !D().expenses.length ? t("expenses.firstOne") : t("expenses.noneInMonth", { month: monthL }) }));
    return;
  }
  box.append(dayGroups(list));
}

/* ---------------- Reports ---------------- */

function renderReports() {
  const root = $("view-reports");
  root.replaceChildren();
  const seg = h("div", { class: "segmented", role: "tablist", "aria-label": t("reports.period") });
  ["week", "month", "year"].forEach((p) => seg.append(h("button", {
    type: "button", role: "tab", "aria-selected": String(ui.period === p), text: t(`reports.${p}`),
    onclick: () => { ui.period = p; prefs.period = p; S.savePrefs(prefs); renderReports(); },
  })));
  root.append(seg);
  if (ui.period === "week") renderWeekReport(root);
  else if (ui.period === "year") renderYearReport(root);
  else renderMonthReport(root);
}

function chartBlock() {
  const readout = h("p", { class: "readout", "aria-live": "polite" });
  const host = h("div", { class: "chart-host" });
  return { readout, host, nodes: [readout, host] };
}

function renderWeekReport(root) {
  const ws = D().settings.weekStart;
  const start = ui.week;
  const end = S.addDays(start, 6);
  const thisWeek = S.startOfWeek(S.today(), ws);
  const isCur = start === thisWeek;
  const items = S.inRange(start, end);
  const total = S.sum(items);
  const days = [...Array(7)].map((_, i) => S.addDays(start, i));
  const perDay = days.map((d) => S.sum(items.filter((x) => x.date === d)));
  const elapsed = isCur ? days.filter((d) => d <= S.today()).length : 7;

  root.append(periodNav(S.weekRangeLabel(start),
    () => { ui.week = S.addDays(ui.week, -7); renderReports(); },
    () => { ui.week = S.addDays(ui.week, 7); renderReports(); },
    () => { ui.week = thisWeek; renderReports(); }));

  // headline + daily chart
  const prev = S.sum(S.inRange(S.addDays(start, -7), S.addDays(start, -7 + elapsed - 1)));
  const sub = [items.length ? plural(items.length, "count.one", "count.many") : t("count.none")];
  if (total > 0 && prev > 0) sub.push(compareText(total, prev, isCur ? t("cmp.lastWeekSoFar") : t("cmp.lastWeek")));
  const avg = elapsed ? Math.round(total / elapsed) : 0;
  const c1 = chartBlock();
  root.append(h("section", { class: "card summary" },
    h("span", { class: "eyebrow", text: isCur ? t("reports.spentThisWeek") : t("reports.spentInWeek") }),
    h("span", { class: "total num", text: S.money(total) }),
    h("span", { class: "sub", text: sub.join(" · ") }),
    ...c1.nodes));
  const todayIdx = days.indexOf(S.today());
  barChart(c1.host, {
    bars: days.map((d, i) => ({ label: S.fmtDate(d, { weekday: "narrow" }), title: S.fmtDate(d, { weekday: "long", day: "numeric", month: "short" }), value: perDay[i] })),
    refLines: [{ value: avg, label: t("chart.avg"), kind: "avg" }],
    readout: c1.readout, idleText: t("chart.tapHint"), format: S.money, selected: todayIdx, height: 170,
    ariaLabel: t("aria.weekChart"),
  });

  // stats
  if (items.length) {
    const maxDay = perDay.indexOf(Math.max(...perDay));
    const big = items.reduce((a, b) => (b.cents > a.cents ? b : a));
    const noSpend = days.slice(0, elapsed).filter((d, i) => perDay[i] === 0).length;
    root.append(card(statGrid([
      [t("stats.dailyAvg"), S.money(avg)],
      [t("stats.biggestDay"), S.money(perDay[maxDay]), S.fmtDate(days[maxDay], { weekday: "long" })],
      [t("stats.biggestExpense"), S.money(big.cents), big.note || S.catNameById(big.categoryId)],
      [t("stats.noSpendDays"), `${noSpend}/${elapsed}`],
    ])));
  }

  // last 8 weeks
  const weeks = [...Array(8)].map((_, i) => S.addDays(start, -7 * (7 - i)));
  const weekTotals = weeks.map((w) => S.sum(S.inRange(w, S.addDays(w, 6))));
  const counted = weekTotals.filter((v, i) => i < 7 || !isCur);
  const wAvg = counted.length ? Math.round(counted.reduce((a, b) => a + b, 0) / counted.length) : 0;
  const c2 = chartBlock();
  root.append(card(cardHead(t("reports.last8weeks")), ...c2.nodes));
  barChart(c2.host, {
    bars: weeks.map((w, i) => ({ label: S.fmtDate(w, { day: "numeric", month: "numeric" }), title: S.weekRangeLabel(w), value: weekTotals[i] })),
    refLines: [{ value: wAvg, label: t("chart.avg"), kind: "avg" }],
    readout: c2.readout, idleText: t("chart.tapHint"), format: S.money, selected: 7, height: 150,
    ariaLabel: t("aria.weeksChart"),
  });

  if (items.length) root.append(card(cardHead(t("home.whereItWent")), ...categoryBreakdown(items)));
}

function renderMonthReport(root) {
  const m = ui.month;
  const items = S.inMonth(m);
  const total = S.sum(items);
  const isCur = m === curMonth();
  const days = S.daysIn(m);
  const dayNow = isCur ? S.dayOfMonth(S.today()) : days;
  root.append(periodNav(S.monthName(m),
    () => { ui.month = S.addMonths(m, -1); renderReports(); },
    () => { ui.month = S.addMonths(m, 1); renderReports(); },
    () => { ui.month = curMonth(); renderReports(); }));

  const perDay = new Array(days).fill(0);
  items.forEach((x) => { perDay[S.dayOfMonth(x.date) - 1] += x.cents; });
  const avg = Math.round(total / dayNow);
  const c = chartBlock();
  root.append(h("section", { class: "card summary" },
    h("span", { class: "eyebrow", text: t("home.spentIn", { month: S.monthName(m, { month: "long" }) }) }),
    h("span", { class: "total num", text: S.money(total) }),
    h("span", { class: "sub", text: t("stats.avgPerDay", { amount: S.money(avg) }) }),
    ...c.nodes));
  barChart(c.host, {
    bars: perDay.map((v, i) => {
      const d = i + 1;
      const iso = `${m}-${S.pad(d)}`;
      return { label: d === 1 || d % 5 === 0 ? String(d) : "", title: S.fmtDate(iso, { weekday: "short", day: "numeric", month: "short" }), value: v };
    }),
    refLines: [{ value: avg, label: t("chart.avg"), kind: "avg" }],
    readout: c.readout, idleText: t("chart.tapHint"), format: S.money, selected: isCur ? dayNow - 1 : -1, height: 170,
    ariaLabel: t("aria.monthChart"),
  });

  const ins = monthInsights(m);
  if (ins.length) root.append(card(cardHead(t("home.highlights")), insightList(ins)));

  root.append(card(cardHead(t("home.whereItWent")), ...categoryBreakdown(items, { withBudgets: true, onPick: (id) => { goToExpenses(id); } })));

  if (items.length) {
    const top = [...items].sort((a, b) => b.cents - a.cents).slice(0, 5);
    root.append(card(cardHead(t("reports.top5")), h("div", {}, top.map(expenseRow))));
  }
}

function renderYearReport(root) {
  const y = ui.year;
  const curY = Number(S.today().slice(0, 4));
  const items = S.inRange(`${y}-01-01`, `${y}-12-31`);
  const total = S.sum(items);
  const months = [...Array(12)].map((_, i) => `${y}-${S.pad(i + 1)}`);
  const perMonth = months.map((m) => S.sum(items.filter((x) => x.date.startsWith(m))));
  const elapsed = y === curY ? Number(S.today().slice(5, 7)) : y < curY ? 12 : 0;
  const avg = elapsed ? Math.round(perMonth.slice(0, elapsed).reduce((a, b) => a + b, 0) / elapsed) : 0;

  root.append(periodNav(String(y),
    () => { ui.year -= 1; renderReports(); },
    () => { ui.year += 1; renderReports(); },
    () => { ui.year = curY; renderReports(); }));

  const c = chartBlock();
  const budget = D().settings.budgetCents;
  root.append(h("section", { class: "card summary" },
    h("span", { class: "eyebrow", text: t("reports.spentInYear", { year: y }) }),
    h("span", { class: "total num", text: S.money(total) }),
    h("span", { class: "sub", text: t("stats.avgPerMonth", { amount: S.money(avg) }) }),
    ...c.nodes));
  barChart(c.host, {
    bars: months.map((m, i) => ({ label: S.monthName(m, { month: "narrow" }), title: S.monthName(m), value: perMonth[i] })),
    refLines: [{ value: avg, label: t("chart.avg"), kind: "avg" }, { value: budget, label: t("chart.budget"), kind: "budget" }],
    readout: c.readout, idleText: t("chart.tapHint"), format: S.money, selected: y === curY ? elapsed - 1 : -1, height: 180,
    ariaLabel: t("aria.yearChart"),
  });

  if (!items.length) return;

  const withData = perMonth.map((v, i) => [v, i]).slice(0, elapsed || 12).filter(([v]) => v > 0);
  const hi = withData.reduce((a, b) => (b[0] > a[0] ? b : a));
  const lo = withData.reduce((a, b) => (b[0] < a[0] ? b : a));
  const cats = S.byCategory(items);
  const big = items.reduce((a, b) => (b.cents > a.cents ? b : a));
  root.append(card(statGrid([
    [t("stats.highestMonth"), S.money(hi[0]), S.monthName(months[hi[1]], { month: "long" })],
    [t("stats.lowestMonth"), S.money(lo[0]), S.monthName(months[lo[1]], { month: "long" })],
    [t("stats.topCategory"), S.catNameById(cats[0][0]), `${Math.round((cats[0][1] / total) * 100)}% · ${S.money(cats[0][1])}`],
    [t("stats.biggestExpense"), S.money(big.cents), big.note || S.catNameById(big.categoryId)],
  ])));

  // category trends: one small row per category, months as mini bars
  const trend = h("div", { class: "trends" });
  cats.forEach(([id, cents]) => {
    const c2 = S.category(id);
    const series = months.map((m) => S.sum(items.filter((x) => x.categoryId === id && x.date.startsWith(m))));
    trend.append(h("div", { class: "trend" },
      h("span", { class: "trend-name" }, dot(S.catColor(c2)), h("span", { text: S.catName(c2) })),
      miniBars(series, S.catColor(c2), y === curY ? elapsed - 1 : -1),
      h("span", { class: "num trend-total", text: S.moneyWhole(cents) })));
  });
  root.append(card(cardHead(t("reports.trends")), h("p", { class: "hint", text: t("reports.trendsHint") }), trend));
}

/* ---------------- Settings ---------------- */

function renderSettings() {
  const root = $("view-settings");
  root.replaceChildren();
  const s = D().settings;

  const lang = h("select", { id: "langSelect" });
  Object.entries(LANGS).forEach(([k, v]) => lang.append(new Option(v, k, false, k === s.lang)));
  lang.addEventListener("change", () => {
    s.lang = lang.value;
    persist();
    setLang(s.lang);
    applyStatic();
    renderAll();
  });

  const cur = h("select", { id: "currencySelect" });
  S.CURRENCIES.forEach((c) => cur.append(new Option(c, c, false, c === s.currency)));
  cur.addEventListener("change", () => { s.currency = cur.value; persist(); renderAll(); });

  const week = h("select", { id: "weekSelect" });
  [0, 1].forEach((d) => week.append(new Option(S.weekdayName(d), String(d), false, d === s.weekStart)));
  week.addEventListener("change", () => {
    s.weekStart = Number(week.value);
    ui.week = S.startOfWeek(S.today(), s.weekStart);
    persist();
  });

  const budget = h("input", { id: "budgetInput", type: "text", inputmode: "decimal", autocomplete: "off", placeholder: t("settings.noBudget") });
  budget.value = s.budgetCents ? S.amountForInput(s.budgetCents) : "";
  budget.addEventListener("change", () => {
    const cents = budget.value.trim() ? S.parseAmount(budget.value) : 0;
    s.budgetCents = cents > 0 ? cents : 0;
    budget.value = s.budgetCents ? S.amountForInput(s.budgetCents) : "";
    persist();
    toast(s.budgetCents ? t("toast.budgetSaved", { amount: S.money(s.budgetCents) }) : t("toast.budgetRemoved"));
  });

  const field = (id, label, control) => h("div", { class: "field" }, h("label", { for: id, text: label }), control);
  root.append(card(cardHead(t("settings.preferences")),
    h("div", { class: "row2" }, field("langSelect", t("settings.language"), lang), field("currencySelect", t("settings.currency"), cur)),
    h("div", { class: "row2" }, field("budgetInput", t("settings.monthlyBudget"), budget), field("weekSelect", t("settings.weekStart"), week))));

  // categories
  const list = h("div", { class: "cat-list" });
  D().categories.forEach((c) => list.append(h("button", { class: "cat-edit", type: "button", onclick: () => openCatSheet(c) },
    dot(S.catColor(c)),
    h("span", { class: "cat-name", text: S.catName(c) }),
    h("small", { text: c.budgetCents ? t("settings.catBudget", { amount: S.money(c.budgetCents) }) : t("settings.noCatBudget") }),
    icon("chevR"))));
  root.append(card(cardHead(t("settings.categories")), h("p", { class: "hint", text: t("settings.categoriesHint") }), list,
    h("button", { class: "secondary with-icon", type: "button", onclick: () => openCatSheet(null) }, icon("plus"), t("settings.addCategory"))));

  // data
  const n = D().expenses.length;
  const last = s.lastBackupAt;
  root.append(card(cardHead(t("settings.yourData")),
    h("p", { class: "hint", text: t("settings.dataHint") }),
    h("p", { class: "hint", text: `${plural(n, "settings.savedOne", "settings.savedMany")} ${t("settings.lastBackup", { date: last ? S.fmtDate(S.isoDate(new Date(last)), { day: "numeric", month: "short", year: "numeric" }) : t("settings.never") })}` }),
    h("button", { class: "secondary", type: "button", text: t("settings.backup"), onclick: backup }),
    h("button", { class: "secondary", type: "button", text: t("settings.csv"), onclick: exportCsv }),
    h("button", { class: "secondary", type: "button", text: t("settings.restore"), onclick: () => $("restoreInput").click() })));

  const wipe = h("button", { id: "wipeBtn", class: "danger-btn outline", type: "button", text: t("settings.wipe") });
  let armed = false;
  let timer;
  wipe.addEventListener("click", () => {
    if (!armed) {
      armed = true;
      wipe.classList.add("armed");
      wipe.textContent = plural(D().expenses.length, "settings.wipeConfirmOne", "settings.wipeConfirmMany");
      timer = setTimeout(() => { armed = false; wipe.classList.remove("armed"); wipe.textContent = t("settings.wipe"); }, 5000);
      return;
    }
    clearTimeout(timer);
    const keepLang = s.lang;
    S.resetData();
    D().settings.lang = keepLang;
    persist();
    renderAll();
    toast(t("toast.wiped"));
  });
  root.append(card(cardHead(t("settings.startOver")), wipe));

  const about = h("p", { class: "hint small center", text: `Pocket Ledger ${APP_VERSION}` });
  if (navigator.storage && navigator.storage.persisted) {
    navigator.storage.persisted().then((p) => {
      about.textContent = `Pocket Ledger ${APP_VERSION} · ${t(p ? "settings.storageSafe" : "settings.storageRisk")}`;
    }).catch(() => {});
  }
  root.append(about);
}

function openSettingsAt(field) {
  location.hash = "#settings";
  requestAnimationFrame(() => {
    const target = field === "budget" ? $("budgetInput") : null;
    if (target) { target.scrollIntoView({ block: "center" }); target.focus(); }
  });
}

/* ---------------- render dispatch ---------------- */

function renderView() {
  if (ui.view === "home") renderHome();
  else if (ui.view === "expenses") renderExpenses();
  else if (ui.view === "reports") renderReports();
  else renderSettings();
}

function renderAll() {
  renderAppbar();
  renderView();
}

function route() {
  const v = location.hash.slice(1);
  ui.view = VIEWS.includes(v) ? v : "home";
  VIEWS.forEach((name) => { $(`view-${name}`).hidden = name !== ui.view; });
  document.querySelectorAll(".tab[data-view]").forEach((a) => {
    if (a.dataset.view === ui.view) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  renderAll();
}

/* ---------------- toast ---------------- */

let toastTimer;
function toast(message, actionLabel, action) {
  const box = $("toast");
  $("toastText").textContent = message;
  const btn = $("toastAction");
  btn.hidden = !actionLabel;
  if (actionLabel) {
    btn.textContent = actionLabel;
    btn.onclick = () => { box.hidden = true; action(); };
  }
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { box.hidden = true; }, actionLabel ? 6000 : 3000);
}

/* ---------------- expense sheet ---------------- */

function renderChips() {
  const box = $("catChips");
  box.replaceChildren();
  D().categories.forEach((c) => {
    box.append(h("button", {
      class: "chip", type: "button", role: "radio", "aria-checked": String(c.id === ui.category),
      onclick: () => { ui.category = c.id; renderChips(); },
    }, dot(S.catColor(c)), S.catName(c)));
  });
  box.append(h("button", { class: "chip add-chip", type: "button", onclick: () => openCatSheet(null, true) }, icon("plus"), t("sheet.newCategory")));
}

function fillMethods() {
  const sel = $("method");
  const v = sel.value;
  sel.replaceChildren();
  S.METHODS.forEach((m) => sel.append(new Option(t(`method.${m}`), m)));
  if (v) sel.value = v;
}

function openExpenseSheet(exp) {
  ui.editingId = exp ? exp.id : null;
  $("sheetTitle").textContent = t(exp ? "sheet.editTitle" : "sheet.addTitle");
  $("saveBtn").textContent = t(exp ? "action.saveChanges" : "action.addExpense");
  $("deleteBtn").hidden = !exp;
  $("amount").value = exp ? S.amountForInput(exp.cents) : "";
  $("amount").placeholder = S.amountForInput(0);
  const lastCat = D().categories.some((c) => c.id === prefs.lastCategory) ? prefs.lastCategory : D().categories[0].id;
  ui.category = exp ? exp.categoryId : lastCat;
  $("note").value = exp ? exp.note : "";
  const defDate = ui.month === curMonth() ? S.today() : `${ui.month}-01`;
  $("date").value = exp ? exp.date : defDate;
  fillMethods();
  $("method").value = exp ? exp.method : (prefs.lastMethod || "card");
  $("formMsg").textContent = "";
  $("curSym").textContent = S.currencySymbol();
  renderChips();
  $("sheet").showModal();
  if (!exp) $("amount").focus();
}

function onExpenseSubmit(e) {
  e.preventDefault();
  const msg = $("formMsg");
  const cents = S.parseAmount($("amount").value);
  if (!(cents > 0)) { msg.textContent = t("err.amount"); $("amount").focus(); return; }
  if (cents >= 1e12) { msg.textContent = t("err.tooLarge"); $("amount").focus(); return; }
  const date = $("date").value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { msg.textContent = t("err.date"); $("date").focus(); return; }
  const rec = { cents, categoryId: ui.category, note: $("note").value.trim().slice(0, 120), date, method: $("method").value };
  const editing = ui.editingId;
  if (editing) {
    const x = D().expenses.find((ex) => ex.id === editing);
    if (x) Object.assign(x, rec);
  } else {
    D().expenses.push({ id: S.uid(), createdAt: Date.now(), ...rec });
  }
  prefs.lastCategory = rec.categoryId;
  prefs.lastMethod = rec.method;
  S.savePrefs(prefs);
  if (!persist()) return;
  $("sheet").close();
  ui.month = date.slice(0, 7);
  renderAll();
  toast(editing ? t("toast.saved") : t("toast.added", { amount: S.money(cents), cat: S.catNameById(rec.categoryId) }));
}

function deleteEditingExpense() {
  const idx = D().expenses.findIndex((x) => x.id === ui.editingId);
  if (idx === -1) return;
  const [removed] = D().expenses.splice(idx, 1);
  persist();
  $("sheet").close();
  renderAll();
  toast(t("toast.deleted", { what: removed.note || S.catNameById(removed.categoryId) }), t("action.undo"), () => {
    D().expenses.push(removed);
    persist();
    renderAll();
  });
}

/* ---------------- category sheet ---------------- */

function renderSwatches() {
  const box = $("swatches");
  box.replaceChildren();
  S.PALETTE.forEach((p, i) => box.append(h("button", {
    class: "swatch", type: "button", role: "radio", "aria-checked": String(p === ui.catColor),
    "aria-label": t("sheet.color", { n: i + 1 }), style: `background:var(--${p})`,
    onclick: () => { ui.catColor = p; renderSwatches(); },
  })));
}

let catDeleteArmed = false;
let catDeleteTimer;
function disarmCatDelete() {
  catDeleteArmed = false;
  clearTimeout(catDeleteTimer);
  const b = $("catDeleteBtn");
  b.classList.remove("armed");
  b.textContent = t("sheet.deleteCategory");
}

function openCatSheet(cat, fromExpense = false) {
  ui.editingCatId = cat ? cat.id : null;
  ui.catFromExpense = fromExpense;
  ui.catColor = cat ? cat.color : S.nextFreeColor();
  $("catSheetTitle").textContent = t(cat ? "sheet.editCategory" : "sheet.newCategoryTitle");
  $("catName").value = cat ? S.catName(cat) : "";
  $("catBudget").value = cat && cat.budgetCents ? S.amountForInput(cat.budgetCents) : "";
  $("catMsg").textContent = "";
  $("catDeleteBtn").hidden = !cat || cat.id === S.OTHER;
  $("catOtherNote").hidden = !(cat && cat.id === S.OTHER);
  disarmCatDelete();
  renderSwatches();
  $("catSheet").showModal();
  if (!cat) $("catName").focus();
}

function onCatSubmit(e) {
  e.preventDefault();
  const name = $("catName").value.trim().slice(0, 30);
  if (!name) { $("catMsg").textContent = t("err.catName"); $("catName").focus(); return; }
  const clash = D().categories.find((c) => S.catName(c).toLowerCase() === name.toLowerCase() && c.id !== ui.editingCatId);
  if (clash) { $("catMsg").textContent = t("err.catExists", { name: S.catName(clash) }); $("catName").focus(); return; }
  const rawBudget = $("catBudget").value.trim();
  const budgetCents = rawBudget ? S.parseAmount(rawBudget) : 0;
  if (rawBudget && !(budgetCents > 0)) { $("catMsg").textContent = t("err.amount"); $("catBudget").focus(); return; }

  let cat = ui.editingCatId ? D().categories.find((c) => c.id === ui.editingCatId) : null;
  if (cat) {
    // keep a default category translatable unless its name was actually changed
    const defaultName = cat.key ? t(`cat.${cat.key}`) : null;
    cat.name = defaultName && name === defaultName ? "" : name;
    cat.color = ui.catColor;
    cat.budgetCents = budgetCents > 0 ? budgetCents : 0;
  } else {
    cat = { id: S.uid(), key: null, name, color: ui.catColor, budgetCents: budgetCents > 0 ? budgetCents : 0 };
    const otherIdx = D().categories.findIndex((c) => c.id === S.OTHER);
    D().categories.splice(otherIdx === -1 ? D().categories.length : otherIdx, 0, cat);
  }
  if (!persist()) return;
  $("catSheet").close();
  if (ui.catFromExpense && $("sheet").open) { ui.category = cat.id; renderChips(); }
  renderAll();
  toast(t(ui.editingCatId ? "toast.catSaved" : "toast.catAdded", { name: S.catName(cat) }));
}

function onCatDelete() {
  const cat = D().categories.find((c) => c.id === ui.editingCatId);
  if (!cat || cat.id === S.OTHER) return;
  const used = D().expenses.filter((x) => x.categoryId === cat.id);
  const b = $("catDeleteBtn");
  if (!catDeleteArmed) {
    catDeleteArmed = true;
    b.classList.add("armed");
    b.textContent = used.length ? plural(used.length, "sheet.deleteConfirmOne", "sheet.deleteConfirmMany") : t("sheet.deleteConfirmEmpty");
    catDeleteTimer = setTimeout(disarmCatDelete, 5000);
    return;
  }
  disarmCatDelete();
  const idx = D().categories.indexOf(cat);
  D().categories.splice(idx, 1);
  used.forEach((x) => { x.categoryId = S.OTHER; });
  if (ui.filterCat === cat.id) ui.filterCat = null;
  persist();
  $("catSheet").close();
  renderAll();
  toast(t("toast.catDeleted", { name: S.catName(cat) }), t("action.undo"), () => {
    D().categories.splice(idx, 0, cat);
    used.forEach((x) => { x.categoryId = cat.id; });
    persist();
    renderAll();
  });
}

/* ---------------- backup, export, restore ---------------- */

async function deliverFile(name, mime, text) {
  const file = new File([text], name, { type: mime });
  const touch = matchMedia("(pointer: coarse)").matches;
  if (touch && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      return true;
    } catch (e) {
      if (e && e.name === "AbortError") return false;
    }
  }
  const url = URL.createObjectURL(file);
  const a = h("a", { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return true;
}

async function backup() {
  const payload = { app: "pocket-ledger", exportedAt: new Date().toISOString(), ...D() };
  if (await deliverFile(`pocket-ledger-backup-${S.today()}.json`, "application/json", JSON.stringify(payload, null, 1))) {
    D().settings.lastBackupAt = Date.now();
    persist();
    renderAll();
    toast(t("toast.backupDone"));
  }
}

function csvCell(v) {
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // stop spreadsheets reading notes as formulas
  return /[",;\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

async function exportCsv() {
  if (!D().expenses.length) { toast(t("toast.nothingToExport")); return; }
  const rows = [[t("csv.date"), t("csv.category"), t("csv.note"), t("csv.method"), t("csv.amount"), t("csv.currency")]];
  [...D().expenses].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt).forEach((x) => rows.push([
    x.date, S.catNameById(x.categoryId), x.note, t(`method.${x.method}`), (x.cents / 100).toFixed(2), D().settings.currency,
  ]));
  const csv = "﻿" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
  if (await deliverFile(`pocket-ledger-${S.today()}.csv`, "text/csv", csv)) toast(t("toast.csvDone"));
}

async function restore(file) {
  if (!file) return;
  let parsed;
  try { parsed = JSON.parse(await file.text()); } catch (e) { parsed = null; }
  if (!parsed || !Array.isArray(parsed.expenses)) { toast(t("toast.notBackup")); return; }
  const incoming = S.normalize(parsed);
  const wasEmpty = D().expenses.length === 0;
  const catIds = new Set(D().categories.map((c) => c.id));
  incoming.categories.forEach((c) => {
    if (catIds.has(c.id)) return;
    const otherIdx = D().categories.findIndex((x) => x.id === S.OTHER);
    D().categories.splice(otherIdx === -1 ? D().categories.length : otherIdx, 0, c);
  });
  const have = new Set(D().expenses.map((x) => x.id));
  const added = incoming.expenses.filter((x) => !have.has(x.id));
  D().expenses.push(...added);
  if (wasEmpty) {
    D().settings.currency = incoming.settings.currency;
    D().settings.budgetCents = incoming.settings.budgetCents;
    incoming.categories.forEach((c) => {
      const mine = D().categories.find((x) => x.id === c.id);
      if (mine) Object.assign(mine, { name: c.name, color: c.color, budgetCents: c.budgetCents });
    });
  }
  persist();
  renderAll();
  toast(added.length ? plural(added.length, "toast.restoredOne", "toast.restoredMany") : t("toast.restoredNone"));
}

/* ---------------- install prompt & updates ---------------- */

const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let installEvent = null;

function showInstallCard() {
  if (isStandalone() || prefs.installDismissed) return;
  if (installEvent) { $("installText").textContent = t("install.android"); $("installBtn").hidden = false; }
  else if (isIOS) { $("installText").textContent = t("install.ios"); $("installBtn").hidden = true; }
  else return;
  $("installCard").hidden = false;
}

window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvent = e; showInstallCard(); });
window.addEventListener("appinstalled", () => { $("installCard").hidden = true; installEvent = null; });

function setupServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  let userAskedReload = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (userAskedReload) location.reload(); });
  navigator.serviceWorker.register("sw.js").then((reg) => {
    const offer = (worker) => {
      $("updateBar").hidden = false;
      $("updateBtn").onclick = () => { userAskedReload = true; worker.postMessage("SKIP_WAITING"); };
    };
    if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
    reg.addEventListener("updatefound", () => {
      const w = reg.installing;
      if (!w) return;
      w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) offer(w); });
    });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
  }).catch(() => {});
}

/* ---------------- wiring ---------------- */

function init() {
  applyStatic();

  $("addBtn").addEventListener("click", () => openExpenseSheet(null));
  $("form").addEventListener("submit", onExpenseSubmit);
  $("closeSheet").addEventListener("click", () => $("sheet").close());
  $("deleteBtn").addEventListener("click", deleteEditingExpense);

  $("catForm").addEventListener("submit", onCatSubmit);
  $("closeCatSheet").addEventListener("click", () => $("catSheet").close());
  $("catDeleteBtn").addEventListener("click", onCatDelete);

  ["sheet", "catSheet"].forEach((id) => {
    $(id).addEventListener("click", (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });
  });

  $("restoreInput").addEventListener("change", (e) => { restore(e.target.files[0]); e.target.value = ""; });

  $("installBtn").addEventListener("click", async () => {
    if (!installEvent) return;
    installEvent.prompt();
    try { await installEvent.userChoice; } catch (e) { /* ignore */ }
    installEvent = null;
    $("installCard").hidden = true;
  });
  $("installDismiss").addEventListener("click", () => { prefs.installDismissed = true; S.savePrefs(prefs); $("installCard").hidden = true; });

  window.addEventListener("hashchange", () => { route(); window.scrollTo(0, 0); });

  // keep two open tabs in step
  window.addEventListener("storage", (e) => {
    if (e.key !== S.STORE_KEY) return;
    S.load();
    setLang(D().settings.lang);
    applyStatic();
    renderAll();
  });

  // charts are sized to the screen: redraw when it changes
  let resizeTimer;
  let lastWidth = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { if (ui.view === "reports") renderView(); }, 150);
  });

  // a new day may have started while the app sat in the background
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") renderAll(); });

  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  const wantsAdd = new URLSearchParams(location.search).get("add") === "1";
  if (wantsAdd || !VIEWS.includes(location.hash.slice(1))) {
    history.replaceState(null, "", `${location.pathname}#${VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "home"}`);
  }
  route();
  showInstallCard();
  setupServiceWorker();
  if (wantsAdd) openExpenseSheet(null);
}

init();
