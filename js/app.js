/* Pocket Ledger: screens, forms and wiring. */
import { t, setLang, applyStatic, LANGS } from "./i18n.js";
import * as S from "./store.js";
import { barChart, miniBars } from "./charts.js";
import { monthInsights } from "./insights.js";
import * as F from "./finance.js";
import * as Lock from "./lock.js";

const APP_VERSION = "3.1.0";
const VIEWS = ["home", "activity", "reports", "plan", "settings"];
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

const SVGNS = "http://www.w3.org/2000/svg";
const ICONS = {
  chevL: "M15 5l-7 7 7 7", chevR: "M9 5l7 7-7 7", plus: "M12 5v14M5 12h14", close: "M6 6l12 12M18 6L6 18",
  pace: "M4 18a8 8 0 1 1 16 0M12 18l4-6",
  biggest: "M12 4v16M6 10l6-6 6 6", topCat: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  change: "M3 17l6-6 4 4 8-8M15 7h6v6", frequent: "M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4M12 8v4l3 2",
  weekday: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", noSpend: "M5 12l4 4 10-10",
  catBudget: "M12 3l9 16H3zM12 10v4M12 17v.5",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  back: "M15 5l-7 7 7 7",
  repeat: "M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", backup: "M12 3v12M7 10l5 5 5-5M4 21h16",
  goal: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
};
function icon(name) {
  const svg = document.createElementNS(SVGNS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const p = document.createElementNS(SVGNS, "path");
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
  filter: null, // null = all, "income", or a category id
  // entry sheet
  entryType: "expense",
  editingId: null,
  category: null,
  source: "salary",
  catTouched: false,
  // category sheet
  editingCatId: null,
  catFromSheet: null,
  catColor: "c1",
  // goal & recurring sheets
  editingGoalId: null,
  goalColor: "c3",
  editingRecId: null,
  recType: "expense",
  recCategory: null,
  recSource: "salary",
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

/* A button that needs a second tap within 5 seconds. */
function armed(btn, confirmText, onConfirm) {
  const original = btn.textContent;
  let timer = null;
  const reset = () => { clearTimeout(timer); timer = null; btn.classList.remove("armed"); btn.textContent = original; };
  btn.addEventListener("click", () => {
    if (!timer) {
      btn.classList.add("armed");
      btn.textContent = typeof confirmText === "function" ? confirmText() : confirmText;
      timer = setTimeout(reset, 5000);
      return;
    }
    reset();
    onConfirm();
  });
  return btn;
}

function periodNav(label, onPrev, onNext, onLabel, labelAria) {
  return h("div", { class: "period-nav" },
    h("button", { class: "icon-btn", type: "button", "aria-label": t("nav.prev"), onclick: onPrev }, icon("chevL")),
    h("button", { class: "period-label", type: "button", text: label, "aria-label": labelAria || label, onclick: onLabel }),
    h("button", { class: "icon-btn", type: "button", "aria-label": t("nav.next"), onclick: onNext }, icon("chevR")));
}

const sourceName = (s) => t(`source.${s}`);

/* One row for an expense or an income entry. */
function entryRow(x) {
  const isIncome = !!x.source;
  const c = isIncome ? null : S.category(x.categoryId);
  const name = x.note || (isIncome ? sourceName(x.source) : S.catName(c));
  const meta = isIncome ? `${t("entry.income")} · ${sourceName(x.source)}` : `${S.catName(c)} · ${t(`method.${x.method}`)}`;
  return h("button", {
    class: "item", type: "button",
    "aria-label": t("aria.editExpense", { what: name, amount: S.money(x.cents) }),
    onclick: () => openEntrySheet(x),
  },
  isIncome ? h("span", { class: "dot income-dot" }) : dot(S.catColor(c)),
  h("span", { class: "what" },
    h("b", { text: name }),
    h("small", {}, meta, x.recurringId ? h("span", { class: "rec-tag", title: t("rec.tag") }, icon("repeat")) : null)),
  h("span", { class: `amt num${isIncome ? " plus" : ""}`, text: (isIncome ? "+" : "") + S.money(x.cents) }));
}

function dayGroups(list) {
  const frag = document.createDocumentFragment();
  const groups = new Map();
  list.forEach((x) => { if (!groups.has(x.date)) groups.set(x.date, []); groups.get(x.date).push(x); });
  groups.forEach((xs, date) => {
    const label = date === S.today() ? t("day.today")
      : date === S.addDays(S.today(), -1) ? t("day.yesterday")
        : S.fmtDate(date, { weekday: "short", day: "numeric", month: "short" });
    const spent = S.sum(xs.filter((x) => !x.source));
    frag.append(h("div", { class: "day" },
      h("div", { class: "dayhead" }, h("span", { text: label }), h("span", { class: "num", text: spent ? S.money(spent) : "" })),
      xs.map(entryRow)));
  });
  return frag;
}

const newestFirst = (a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt;

/* Category breakdown: stacked bar + labelled rows, with per-category budgets when set. */
function categoryBreakdown(items, { withBudgets = false, onPick } = {}) {
  const total = S.sum(items);
  const spent = new Map(S.byCategory(items));
  const ids = [...spent.keys()];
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

function goToActivity(filter) {
  ui.filter = filter || null;
  ui.search = "";
  location.hash = "#activity";
}

/* ---------------- app bar ---------------- */

function renderAppbar() {
  const bar = $("appbarIn");
  bar.replaceChildren();
  if (ui.view === "home" || ui.view === "activity") {
    const isCur = ui.month === curMonth();
    bar.append(periodNav(S.monthName(ui.month),
      () => { ui.month = S.addMonths(ui.month, -1); renderAll(); },
      () => { ui.month = S.addMonths(ui.month, 1); renderAll(); },
      () => { ui.month = curMonth(); renderAll(); },
      isCur ? S.monthName(ui.month) : t("aria.backToThisMonth", { month: S.monthName(ui.month) })));
  } else if (ui.view === "settings") {
    bar.append(h("button", { class: "icon-btn", type: "button", "aria-label": t("nav.back"), onclick: () => { if (history.length > 1) history.back(); else location.hash = "#home"; } }, icon("back")),
      h("h1", { class: "view-title", text: t("tab.settings") }));
  } else {
    bar.append(h("h1", { class: "view-title", text: t(`tab.${ui.view}`) }));
  }
  if (ui.view !== "settings") {
    bar.append(h("span", { class: "spacer" }),
      h("a", { class: "icon-btn", href: "#settings", "aria-label": t("tab.settings") }, icon("gear")));
  }
}

/* ---------------- Home ---------------- */

function backupDueDays() {
  const s = D().settings;
  const entries = [...D().expenses, ...D().income];
  if (!s.backupEvery || entries.length < 10) return 0;
  if ((prefs.backupSnoozeUntil || 0) > Date.now()) return 0;
  const since = s.lastBackupAt || Math.min(...entries.map((x) => x.createdAt));
  const days = Math.floor((Date.now() - since) / 864e5);
  return days >= s.backupEvery ? days : 0;
}

function renderHome() {
  const root = $("view-home");
  root.replaceChildren();
  const m = ui.month;
  const items = S.inMonth(m);
  const total = S.sum(items);
  const income = S.sum(S.incomeInMonth(m));
  const isCur = m === curMonth();
  const dayNow = S.dayOfMonth(S.today());

  const due = backupDueDays();
  if (due) {
    root.append(h("section", { class: "card notice" },
      h("span", { text: S.store.data.settings.lastBackupAt ? t("backup.dueDays", { n: due }) : t("backup.never") }),
      h("div", { class: "notice-actions" },
        h("button", { class: "pill-btn", type: "button", text: t("backup.now"), onclick: backup }),
        linkBtn(t("backup.later"), () => { prefs.backupSnoozeUntil = Date.now() + 3 * 864e5; S.savePrefs(prefs); renderHome(); }))));
  }

  if (!D().expenses.length && !D().income.length) {
    root.append(h("section", { class: "card welcome" },
      h("h2", { text: t("welcome.title") }),
      h("p", { text: t("welcome.body") }),
      h("button", { class: "primary", type: "button", text: t("action.addExpense"), onclick: () => openEntrySheet(null) })));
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

  if (D().income.length) {
    const left = income - total;
    summary.append(h("div", { class: "flow" },
      h("div", {}, h("small", { text: t("home.income") }), h("b", { class: "num plus", text: S.money(income) })),
      h("div", {}, h("small", { text: t("home.left") }), h("b", { class: `num${left < 0 ? " minus" : ""}`, text: (left < 0 ? "−" : "") + S.money(Math.abs(left)) }))));
  }

  const budget = D().settings.budgetCents;
  const bBox = h("div", { class: "budget" });
  if (budget > 0) {
    const left = budget - total;
    const pct = Math.min(100, (total / budget) * 100);
    const state = left < 0 ? "over" : pct >= 80 ? "warn" : "";
    bBox.append(
      h("div", { class: "budget-row" },
        h("span", { class: state ? `status ${state}` : "", text: left >= 0 ? t("budget.left", { amount: S.money(left), budget: S.money(budget) }) : t("budget.over", { amount: S.money(-left), budget: S.money(budget) }) }),
        linkBtn(t("action.change"), () => openSettingsAt("budgetInput"))),
      h("div", { class: `budgetbar ${state}` }, h("i", { style: `width:${pct}%` })));
    if (isCur && left > 0) {
      const daysLeft = S.daysIn(m) - dayNow + 1;
      bBox.append(h("span", { class: "sub", text: t("budget.perDay", { amount: S.money(Math.floor(left / daysLeft)) }) }));
    }
  } else {
    bBox.append(h("div", { class: "budget-row" },
      h("span", { class: "sub", text: t("budget.none") }),
      linkBtn(t("action.setBudget"), () => openSettingsAt("budgetInput"))));
  }
  summary.append(bBox);
  root.append(summary);

  // health score teaser
  const hs = F.healthScore();
  if (hs.score != null) {
    root.append(h("a", { class: "card health-mini", href: "#plan" },
      scoreRing(hs, 56),
      h("span", { class: "health-mini-text" },
        h("small", { text: t("health.title") }),
        h("b", { text: t(`health.level.${hs.level}`) }),
        h("span", { class: "sub", text: t("health.miniHint") })),
      icon("chevR")));
  }

  // highlights
  if (items.length) {
    const ins = monthInsights(m);
    if (ins.length) {
      root.append(card(
        cardHead(t("home.highlights"), linkBtn(t("action.seeReports"), () => { ui.period = "month"; location.hash = "#reports"; })),
        insightList(ins.slice(0, 3))));
    }
  }

  // coming up: recurring items due in the next 14 days
  const soon = D().recurring.map((r) => ({ r, date: F.nextDue(r) }))
    .filter((x) => x.date && x.date <= S.addDays(S.today(), 14))
    .sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
  if (soon.length) {
    root.append(card(cardHead(t("home.comingUp"), linkBtn(t("action.manage"), () => { location.hash = "#plan"; })),
      h("div", {}, soon.map(({ r, date }) => recurringRow(r, date)))));
  }

  // categories
  root.append(card(cardHead(t("home.whereItWent")), ...categoryBreakdown(items, { withBudgets: true, onPick: goToActivity })));

  // recent
  const all = [...items, ...S.incomeInMonth(m)].sort(newestFirst);
  root.append(card(
    cardHead(t("home.recent"), all.length > 5 ? linkBtn(t("action.seeAll"), () => goToActivity(null)) : null),
    all.length ? dayGroups(all.slice(0, 5)) : h("p", { class: "empty", text: t("home.recentEmpty", { month: S.monthName(m, { month: "long" }) }) })));
}

/* ---------------- Activity ---------------- */

function renderActivity() {
  const root = $("view-activity");
  root.replaceChildren();
  const items = S.inMonth(ui.month);
  const incomes = S.incomeInMonth(ui.month);
  const present = S.byCategory(items).map(([id]) => id);
  if (ui.filter && ui.filter !== "income" && !present.includes(ui.filter)) present.unshift(ui.filter);

  const search = h("input", { id: "search", type: "search", placeholder: t("expenses.search"), "aria-label": t("expenses.search"), autocomplete: "off" });
  search.value = ui.search;
  search.addEventListener("input", () => { ui.search = search.value; renderActivityList(); });

  const chips = h("div", { class: "filter-chips", role: "group", "aria-label": t("expenses.filter") });
  const chip = (id, label, color, extraClass) => h("button", {
    class: `chip ${extraClass || ""}`, type: "button", "aria-pressed": String(ui.filter === id),
    onclick: () => { ui.filter = ui.filter === id && id ? null : id; renderActivity(); },
  }, color ? dot(color) : null, label);
  chips.append(chip(null, t("expenses.all")));
  if (incomes.length || ui.filter === "income") chips.append(chip("income", t("entry.income"), "var(--good)"));
  present.forEach((id) => chips.append(chip(id, S.catNameById(id), S.catColorById(id))));

  root.append(card(search, chips, h("p", { class: "sub", id: "listSummary" }), h("div", { id: "activityList" })));
  renderActivityList();
}

function renderActivityList() {
  const box = $("activityList");
  if (!box) return;
  box.replaceChildren();
  const q = ui.search.trim().toLowerCase();
  let list = [];
  if (ui.filter !== "income") {
    list = S.inMonth(ui.month).filter((x) => !ui.filter || x.categoryId === ui.filter)
      .filter((x) => !q || x.note.toLowerCase().includes(q) || S.catNameById(x.categoryId).toLowerCase().includes(q)
        || t(`method.${x.method}`).toLowerCase().includes(q));
  }
  if (!ui.filter || ui.filter === "income") {
    list = list.concat(S.incomeInMonth(ui.month)
      .filter((x) => !q || x.note.toLowerCase().includes(q) || sourceName(x.source).toLowerCase().includes(q)));
  }
  list.sort(newestFirst);
  const spent = S.sum(list.filter((x) => !x.source));
  const earned = S.sum(list.filter((x) => x.source));
  const bits = [];
  if (spent) bits.push(t("activity.spent", { amount: S.money(spent) }));
  if (earned) bits.push(t("activity.earned", { amount: S.money(earned) }));
  $("listSummary").textContent = bits.join(" · ");
  if (!list.length) {
    const monthL = S.monthName(ui.month, { month: "long" });
    box.append(h("p", { class: "empty", text: q || ui.filter ? t("expenses.noMatch", { month: monthL })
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
  barChart(c1.host, {
    bars: days.map((d, i) => ({ label: S.fmtDate(d, { weekday: "narrow" }), title: S.fmtDate(d, { weekday: "long", day: "numeric", month: "short" }), value: perDay[i] })),
    refLines: [{ value: avg, label: t("chart.avg"), kind: "avg" }],
    readout: c1.readout, idleText: t("chart.tapHint"), format: S.money, selected: days.indexOf(S.today()), height: 170,
    ariaLabel: t("aria.weekChart"),
  });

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
  const income = S.sum(S.incomeInMonth(m));
  const sub = [t("stats.avgPerDay", { amount: S.money(avg) })];
  if (income) sub.push(t("reports.incomeLine", { amount: S.money(income) }));
  const c = chartBlock();
  root.append(h("section", { class: "card summary" },
    h("span", { class: "eyebrow", text: t("home.spentIn", { month: S.monthName(m, { month: "long" }) }) }),
    h("span", { class: "total num", text: S.money(total) }),
    h("span", { class: "sub", text: sub.join(" · ") }),
    ...c.nodes));
  barChart(c.host, {
    bars: perDay.map((v, i) => {
      const d = i + 1;
      return { label: d === 1 || d % 5 === 0 ? String(d) : "", title: S.fmtDate(`${m}-${S.pad(d)}`, { weekday: "short", day: "numeric", month: "short" }), value: v };
    }),
    refLines: [{ value: avg, label: t("chart.avg"), kind: "avg" }],
    readout: c.readout, idleText: t("chart.tapHint"), format: S.money, selected: isCur ? dayNow - 1 : -1, height: 170,
    ariaLabel: t("aria.monthChart"),
  });

  const ins = monthInsights(m);
  if (ins.length) root.append(card(cardHead(t("home.highlights")), insightList(ins)));
  root.append(card(cardHead(t("home.whereItWent")), ...categoryBreakdown(items, { withBudgets: true, onPick: goToActivity })));
  if (items.length) {
    const top = [...items].sort((a, b) => b.cents - a.cents).slice(0, 5);
    root.append(card(cardHead(t("reports.top5")), h("div", {}, top.map(entryRow))));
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
  root.append(h("section", { class: "card summary" },
    h("span", { class: "eyebrow", text: t("reports.spentInYear", { year: y }) }),
    h("span", { class: "total num", text: S.money(total) }),
    h("span", { class: "sub", text: t("stats.avgPerMonth", { amount: S.money(avg) }) }),
    ...c.nodes));
  barChart(c.host, {
    bars: months.map((m, i) => ({ label: S.monthName(m, { month: "narrow" }), title: S.monthName(m), value: perMonth[i] })),
    refLines: [{ value: avg, label: t("chart.avg"), kind: "avg" }, { value: D().settings.budgetCents, label: t("chart.budget"), kind: "budget" }],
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

/* ---------------- Plan: health score, goals, recurring ---------------- */

function scoreRing(hs, size) {
  const r = 42;
  const len = 2 * Math.PI * r;
  const svg = document.createElementNS(SVGNS, "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("class", `ring ${hs.level}`);
  svg.setAttribute("width", size);
  svg.setAttribute("height", size);
  svg.style.setProperty("--size", `${size}px`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", t("health.aria", { score: hs.score, level: t(`health.level.${hs.level}`) }));
  const bg = document.createElementNS(SVGNS, "circle");
  Object.entries({ cx: 50, cy: 50, r, class: "ring-bg" }).forEach(([k, v]) => bg.setAttribute(k, v));
  const fg = document.createElementNS(SVGNS, "circle");
  Object.entries({ cx: 50, cy: 50, r, class: "ring-fg", "stroke-dasharray": `${(len * hs.score) / 100} ${len}`, transform: "rotate(-90 50 50)" })
    .forEach(([k, v]) => fg.setAttribute(k, v));
  const tx = document.createElementNS(SVGNS, "text");
  Object.entries({ x: 50, y: 50, class: "ring-text", "text-anchor": "middle", "dominant-baseline": "central" }).forEach(([k, v]) => tx.setAttribute(k, v));
  tx.textContent = String(hs.score);
  svg.append(bg, fg, tx);
  return svg;
}

function healthCard() {
  const hs = F.healthScore();
  const head = cardHead(t("health.title"));
  if (hs.score == null) {
    return card(head, h("p", { class: "hint", text: t("health.notYet") }),
      h("ul", { class: "factors" }, hs.factors.filter((f) => f.points == null).map((f) => h("li", { class: "factor muted" },
        h("span", { class: "factor-name", text: t(`health.f.${f.key}`) }),
        h("small", { text: f.tip })))));
  }
  const top = h("div", { class: "health-top" },
    scoreRing(hs, 108),
    h("div", { class: "health-summary" },
      h("b", { class: `level ${hs.level}`, text: t(`health.level.${hs.level}`) }),
      h("p", { class: "hint", text: t(`health.levelText.${hs.level}`) }),
      h("small", { class: "hint", text: t("health.basis", { n: hs.counted }) })));
  const list = h("ul", { class: "factors" }, hs.factors.map((f) => {
    if (f.points == null) {
      return h("li", { class: "factor muted" },
        h("div", { class: "factor-head" }, h("span", { class: "factor-name", text: t(`health.f.${f.key}`) }), h("span", { class: "num", text: "–" })),
        h("small", { text: f.tip }));
    }
    const state = f.points >= 16 ? "" : f.points >= 8 ? "warn" : "over";
    return h("li", { class: "factor" },
      h("div", { class: "factor-head" },
        h("span", { class: "factor-name", text: t(`health.f.${f.key}`) }),
        h("span", { class: "num factor-pts", text: `${Math.round(f.points)}/20` })),
      h("span", { class: `budgetbar small ${state}` }, h("i", { style: `width:${(f.points / 20) * 100}%` })),
      h("span", { class: "factor-value", text: f.value }),
      h("small", { text: f.tip }));
  }));
  return card(head, top, list, h("p", { class: "hint small", text: t("health.disclaimer") }));
}

function goalRow(g) {
  const saved = S.goalSaved(g);
  const pct = Math.min(100, Math.round((saved / g.targetCents) * 100));
  const need = F.goalMonthlyNeed(g);
  let line = t("goal.progress", { saved: S.money(saved), target: S.money(g.targetCents), pct });
  let sub = "";
  if (saved >= g.targetCents) sub = t("goal.reached");
  else if (need) sub = t("goal.perMonth", { amount: S.money(need), date: S.fmtDate(g.deadline, { month: "short", year: "numeric" }) });
  if (g.emergency) {
    const monthly = F.avgMonthlySpending();
    if (monthly > 0) sub = [t("goal.covers", { n: F.oneDecimal(saved / monthly) }), sub].filter(Boolean).join(" · ");
  }
  return h("button", { class: "goal", type: "button", onclick: () => openGoalSheet(g) },
    h("span", { class: "goal-head" },
      h("span", { class: "goal-name" }, dot(`var(--${g.color})`), h("b", { text: g.name }), g.emergency ? h("span", { class: "badge", text: t("goal.emergencyBadge") }) : null),
      h("span", { class: "num pct", text: `${pct}%` })),
    h("span", { class: "budgetbar" }, h("i", { style: `width:${pct}%;background:var(--${g.color})` })),
    h("small", { text: line }),
    sub ? h("small", { class: "hint", text: sub }) : null);
}

function recurringRow(r, date) {
  const isIncome = r.type === "income";
  const name = r.note || (isIncome ? sourceName(r.source) : S.catNameById(r.categoryId));
  const when = date || F.nextDue(r);
  return h("button", { class: "item", type: "button", onclick: () => openRecSheet(r) },
    isIncome ? h("span", { class: "dot income-dot" }) : dot(S.catColorById(r.categoryId)),
    h("span", { class: "what" },
      h("b", { text: name }),
      h("small", { text: `${F.freqLabel(r)}${when ? " · " + t("rec.next", { date: S.fmtDate(when, { day: "numeric", month: "short" }) }) : ""}` })),
    h("span", { class: `amt num${isIncome ? " plus" : ""}`, text: (isIncome ? "+" : "") + S.money(r.cents) }));
}

function renderPlan() {
  const root = $("view-plan");
  root.replaceChildren();
  root.append(healthCard());

  // goals
  const goals = D().goals;
  const goalCard = card(cardHead(t("goal.title"), linkBtn(t("goal.add"), () => openGoalSheet(null))));
  if (!goals.some((g) => g.emergency)) {
    const monthly = F.avgMonthlySpending();
    const months = D().settings.emergencyMonths;
    const suggested = monthly > 0 ? Math.ceil((monthly * months) / 10000) * 10000 : 0;
    goalCard.append(h("button", { class: "suggest", type: "button", onclick: () => openGoalSheet(null, { emergency: true, targetCents: suggested }) },
      icon("shield"),
      h("span", {},
        h("b", { text: t("goal.suggestTitle") }),
        h("small", { text: suggested ? t("goal.suggestBody", { months, amount: S.money(suggested) }) : t("goal.suggestBodyNoData", { months }) }))));
  }
  if (goals.length) goalCard.append(h("div", { class: "goals" }, goals.map(goalRow)));
  else goalCard.append(h("p", { class: "empty", text: t("goal.empty") }));
  root.append(goalCard);

  // recurring
  const recs = [...D().recurring].sort((a, b) => (F.nextDue(a) || "9").localeCompare(F.nextDue(b) || "9"));
  const monthlyOut = F.recurringMonthly("expense");
  const monthlyIn = F.recurringMonthly("income");
  const recCard = card(cardHead(t("rec.title"), linkBtn(t("rec.add"), () => openRecSheet(null))));
  if (recs.length) {
    const bits = [];
    if (monthlyOut) bits.push(t("rec.monthlyOut", { amount: S.money(monthlyOut) }));
    if (monthlyIn) bits.push(t("rec.monthlyIn", { amount: S.money(monthlyIn) }));
    recCard.append(h("p", { class: "sub", text: bits.join(" · ") }), h("div", {}, recs.map((r) => recurringRow(r))));
  } else {
    recCard.append(h("p", { class: "empty", text: t("rec.empty") }));
  }
  root.append(recCard);
}

/* ---------------- Settings ---------------- */

function renderSettings() {
  const root = $("view-settings");
  root.replaceChildren();
  const s = D().settings;
  const field = (id, label, control) => h("div", { class: "field" }, h("label", { for: id, text: label }), control);
  const select = (id, options, value, onChange) => {
    const sel = h("select", { id });
    options.forEach(([v, label]) => sel.append(new Option(label, String(v), false, String(v) === String(value))));
    sel.addEventListener("change", () => onChange(sel.value));
    return sel;
  };

  const lang = select("langSelect", Object.entries(LANGS), s.lang, (v) => {
    s.lang = v; persist(); setLang(v); applyStatic(); renderAll();
  });
  const cur = select("currencySelect", S.CURRENCIES.map((c) => [c, c]), s.currency, (v) => { s.currency = v; persist(); renderAll(); });
  const week = select("weekSelect", [[0, S.weekdayName(0)], [1, S.weekdayName(1)]], s.weekStart, (v) => {
    s.weekStart = Number(v); ui.week = S.startOfWeek(S.today(), s.weekStart); persist();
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
  const emergency = select("emergencySelect", [3, 6, 12].map((n) => [n, t("settings.months", { n })]), s.emergencyMonths, (v) => { s.emergencyMonths = Number(v); persist(); });

  root.append(card(cardHead(t("settings.preferences")),
    h("div", { class: "row2" }, field("langSelect", t("settings.language"), lang), field("currencySelect", t("settings.currency"), cur)),
    h("div", { class: "row2" }, field("budgetInput", t("settings.monthlyBudget"), budget), field("weekSelect", t("settings.weekStart"), week)),
    field("emergencySelect", t("settings.emergencyTarget"), emergency)));

  // security
  const sec = card(cardHead(t("settings.security")));
  if (Lock.hasPin()) {
    sec.append(h("p", { class: "hint", text: t("settings.pinOn") }),
      h("button", { class: "secondary", type: "button", text: t("settings.pinChange"), onclick: async () => {
        if (await Lock.confirmPin() && await Lock.choosePin()) toast(t("toast.pinChanged"));
      } }),
      h("button", { class: "secondary", type: "button", text: t("settings.pinOff"), onclick: async () => {
        if (await Lock.confirmPin()) { Lock.clearPin(); renderSettings(); toast(t("toast.pinOff")); }
      } }));
  } else {
    sec.append(h("p", { class: "hint", text: t("settings.pinHint") }),
      h("button", { class: "secondary with-icon", type: "button", onclick: async () => {
        if (await Lock.choosePin()) { renderSettings(); toast(t("toast.pinOn")); }
      } }, icon("shield"), t("settings.pinTurnOn")));
  }
  root.append(sec);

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
  const n = D().expenses.length + D().income.length;
  const last = s.lastBackupAt;
  const remind = select("backupEverySelect", [[0, t("settings.remindOff")], [7, t("settings.remindDays", { n: 7 })], [14, t("settings.remindDays", { n: 14 })], [30, t("settings.remindDays", { n: 30 })]],
    s.backupEvery, (v) => { s.backupEvery = Number(v); persist(); });
  root.append(card(cardHead(t("settings.yourData")),
    h("p", { class: "hint", text: t("settings.dataHint") }),
    h("p", { class: "hint", text: `${plural(n, "settings.savedOne", "settings.savedMany")} ${t("settings.lastBackup", { date: last ? S.fmtDate(S.isoDate(new Date(last)), { day: "numeric", month: "short", year: "numeric" }) : t("settings.never") })}` }),
    h("button", { class: "secondary", type: "button", text: t("settings.backup"), onclick: backup }),
    h("button", { class: "secondary", type: "button", text: t("settings.csv"), onclick: exportCsv }),
    h("button", { class: "secondary", type: "button", text: t("settings.restore"), onclick: () => $("restoreInput").click() }),
    field("backupEverySelect", t("settings.remindBackup"), remind)));

  const wipe = armed(h("button", { id: "wipeBtn", class: "danger-btn outline", type: "button", text: t("settings.wipe") }),
    () => plural(D().expenses.length + D().income.length, "settings.wipeConfirmOne", "settings.wipeConfirmMany"),
    () => { wipeAll(); toast(t("toast.wiped")); });
  root.append(card(cardHead(t("settings.startOver")), wipe));

  const about = h("p", { class: "hint small center", text: `Pocket Ledger ${APP_VERSION}` });
  if (navigator.storage && navigator.storage.persisted) {
    navigator.storage.persisted().then((p) => {
      about.textContent = `Pocket Ledger ${APP_VERSION} · ${t(p ? "settings.storageSafe" : "settings.storageRisk")}`;
    }).catch(() => {});
  }
  root.append(about);
}

function wipeAll() {
  const keepLang = D().settings.lang;
  S.resetData();
  D().settings.lang = keepLang;
  persist();
  renderAll();
}

function openSettingsAt(id) {
  location.hash = "#settings";
  setTimeout(() => {
    const target = $(id);
    if (target) { target.scrollIntoView({ block: "center" }); target.focus(); }
  }, 60);
}

/* ---------------- render dispatch ---------------- */

function renderView() {
  if (ui.view === "home") renderHome();
  else if (ui.view === "activity") renderActivity();
  else if (ui.view === "reports") renderReports();
  else if (ui.view === "plan") renderPlan();
  else renderSettings();
}

function renderAll() {
  renderAppbar();
  renderView();
}

function route() {
  let v = location.hash.slice(1);
  if (v === "expenses") v = "activity"; // old link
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

/* ---------------- shared chip pickers ---------------- */

function categoryChips(box, selected, onPick, onNew) {
  box.replaceChildren();
  D().categories.forEach((c) => box.append(h("button", {
    class: "chip", type: "button", role: "radio", "aria-checked": String(c.id === selected), onclick: () => onPick(c.id),
  }, dot(S.catColor(c)), S.catName(c))));
  if (onNew) box.append(h("button", { class: "chip add-chip", type: "button", onclick: onNew }, icon("plus"), t("sheet.newCategory")));
}
function sourceChips(box, selected, onPick) {
  box.replaceChildren();
  S.INCOME_SOURCES.forEach((s) => box.append(h("button", {
    class: "chip", type: "button", role: "radio", "aria-checked": String(s === selected), onclick: () => onPick(s),
  }, sourceName(s))));
}
function fillSelect(sel, values, labelKey) {
  const v = sel.value;
  sel.replaceChildren();
  values.forEach((m) => sel.append(new Option(t(`${labelKey}.${m}`), m)));
  if (v && values.includes(v)) sel.value = v;
}
function segmented(box, options, selected, onPick) {
  box.replaceChildren();
  options.forEach(([v, label]) => box.append(h("button", {
    type: "button", role: "tab", "aria-selected": String(v === selected), text: label, onclick: () => onPick(v),
  })));
}

/* ---------------- entry sheet (expense or income) ---------------- */

/* Expenses you add often, for one-tap entry. */
function quickCombos() {
  const since = S.addDays(S.today(), -120);
  const map = new Map();
  D().expenses.filter((x) => x.date >= since && x.note.trim() && !x.recurringId).forEach((x) => {
    const k = `${x.note.trim().toLowerCase()}|${x.categoryId}`;
    const e = map.get(k) || { n: 0, last: x };
    e.n += 1;
    if (x.date > e.last.date || (x.date === e.last.date && x.createdAt > e.last.createdAt)) e.last = x;
    map.set(k, e);
  });
  return [...map.values()].filter((e) => e.n >= 2).sort((a, b) => b.n - a.n || b.last.date.localeCompare(a.last.date)).slice(0, 6);
}

/* For each note, the category it is most often filed under. */
function noteCategories() {
  const counts = new Map();
  D().expenses.forEach((x) => {
    const k = x.note.trim().toLowerCase();
    if (!k) return;
    if (!counts.has(k)) counts.set(k, { label: x.note.trim(), n: 0, cats: new Map() });
    const e = counts.get(k);
    e.n += 1;
    e.cats.set(x.categoryId, (e.cats.get(x.categoryId) || 0) + 1);
  });
  return counts;
}

function renderEntrySheet() {
  const income = ui.entryType === "income";
  const editing = !!ui.editingId;
  $("sheetTitle").textContent = t(editing ? (income ? "sheet.editIncome" : "sheet.editTitle") : (income ? "sheet.addIncome" : "sheet.addTitle"));
  $("saveBtn").textContent = t(editing ? "action.saveChanges" : (income ? "action.addIncome" : "action.addExpense"));
  $("deleteBtn").textContent = t(income ? "sheet.deleteIncome" : "sheet.deleteExpense");
  $("entryType").hidden = editing;
  segmented($("entryType"), [["expense", t("entry.expense")], ["income", t("entry.income")]], ui.entryType, (v) => {
    ui.entryType = v;
    renderEntrySheet();
  });
  $("chipsLabel").textContent = t(income ? "sheet.source" : "sheet.category");
  $("methodField").hidden = income;
  if (income) sourceChips($("catChips"), ui.source, (s) => { ui.source = s; renderEntrySheet(); });
  else {
    categoryChips($("catChips"), ui.category, (id) => { ui.category = id; ui.catTouched = true; renderEntrySheet(); },
      () => openCatSheet(null, "entry"));
  }

  // quick add
  const quick = $("quickAdd");
  quick.replaceChildren();
  const combos = !income && !editing ? quickCombos() : [];
  quick.hidden = !combos.length;
  if (combos.length) {
    quick.append(h("span", { class: "field-label", text: t("sheet.quick") }));
    const row = h("div", { class: "filter-chips" });
    combos.forEach(({ last }) => row.append(h("button", { class: "chip quick", type: "button", onclick: () => quickAdd(last) },
      dot(S.catColorById(last.categoryId)), last.note.trim(), h("span", { class: "num", text: S.money(last.cents) }))));
    quick.append(row);
  }
}

function openEntrySheet(entry, type) {
  const isIncome = entry ? !!entry.source : type === "income";
  ui.entryType = isIncome ? "income" : "expense";
  ui.editingId = entry ? entry.id : null;
  ui.catTouched = !!entry;
  const lastCat = D().categories.some((c) => c.id === prefs.lastCategory) ? prefs.lastCategory : D().categories[0].id;
  ui.category = entry && !isIncome ? entry.categoryId : lastCat;
  ui.source = entry && isIncome ? entry.source : (prefs.lastSource || "salary");
  $("amount").value = entry ? S.amountForInput(entry.cents) : "";
  $("amount").placeholder = S.amountForInput(0);
  $("note").value = entry ? entry.note : "";
  $("date").value = entry ? entry.date : (ui.month === curMonth() ? S.today() : `${ui.month}-01`);
  fillSelect($("method"), S.METHODS, "method");
  $("method").value = entry && !isIncome ? entry.method : (prefs.lastMethod || "card");
  $("formMsg").textContent = "";
  $("deleteBtn").hidden = !entry;
  $("curSym").textContent = S.currencySymbol();
  const notes = noteCategories();
  const dl = $("noteList");
  dl.replaceChildren();
  [...notes.values()].sort((a, b) => b.n - a.n).slice(0, 40).forEach((e) => dl.append(h("option", { value: e.label })));
  renderEntrySheet();
  $("sheet").showModal();
  if (!entry) $("amount").focus();
}

function quickAdd(last) {
  const rec = { id: S.uid(), createdAt: Date.now(), cents: last.cents, categoryId: last.categoryId, note: last.note.trim(),
    date: ui.month === curMonth() ? S.today() : $("date").value || S.today(), method: last.method, recurringId: null };
  D().expenses.push(rec);
  if (!persist()) return;
  $("sheet").close();
  ui.month = rec.date.slice(0, 7);
  renderAll();
  toast(t("toast.added", { amount: S.money(rec.cents), cat: rec.note }), t("action.undo"), () => {
    D().expenses = D().expenses.filter((x) => x.id !== rec.id);
    persist();
    renderAll();
  });
}

function onEntrySubmit(e) {
  e.preventDefault();
  const msg = $("formMsg");
  const cents = S.parseAmount($("amount").value);
  if (!(cents > 0)) { msg.textContent = t("err.amount"); $("amount").focus(); return; }
  if (cents >= 1e12) { msg.textContent = t("err.tooLarge"); $("amount").focus(); return; }
  const date = $("date").value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { msg.textContent = t("err.date"); $("date").focus(); return; }
  const note = $("note").value.trim().slice(0, 120);
  const income = ui.entryType === "income";
  const editing = ui.editingId;
  if (income) {
    const rec = { cents, source: ui.source, note, date };
    if (editing) Object.assign(D().income.find((x) => x.id === editing) || {}, rec);
    else D().income.push({ id: S.uid(), createdAt: Date.now(), recurringId: null, ...rec });
    prefs.lastSource = ui.source;
  } else {
    const rec = { cents, categoryId: ui.category, note, date, method: $("method").value };
    if (editing) Object.assign(D().expenses.find((x) => x.id === editing) || {}, rec);
    else D().expenses.push({ id: S.uid(), createdAt: Date.now(), recurringId: null, ...rec });
    prefs.lastCategory = rec.categoryId;
    prefs.lastMethod = rec.method;
  }
  S.savePrefs(prefs);
  if (!persist()) return;
  $("sheet").close();
  ui.month = date.slice(0, 7);
  renderAll();
  toast(editing ? t("toast.saved") : t(income ? "toast.addedIncome" : "toast.added", {
    amount: S.money(cents), cat: income ? sourceName(ui.source) : S.catNameById(ui.category),
  }));
}

function deleteEditingEntry() {
  const income = ui.entryType === "income";
  const list = income ? D().income : D().expenses;
  const idx = list.findIndex((x) => x.id === ui.editingId);
  if (idx === -1) return;
  const [removed] = list.splice(idx, 1);
  persist();
  $("sheet").close();
  renderAll();
  const what = removed.note || (income ? sourceName(removed.source) : S.catNameById(removed.categoryId));
  toast(t("toast.deleted", { what }), t("action.undo"), () => { list.push(removed); persist(); renderAll(); });
}

/* ---------------- category sheet ---------------- */

function swatchPicker(box, selected, onPick) {
  box.replaceChildren();
  S.PALETTE.forEach((p, i) => box.append(h("button", {
    class: "swatch", type: "button", role: "radio", "aria-checked": String(p === selected),
    "aria-label": t("sheet.color", { n: i + 1 }), style: `background:var(--${p})`, onclick: () => onPick(p),
  })));
}
const renderCatSwatches = () => swatchPicker($("swatches"), ui.catColor, (p) => { ui.catColor = p; renderCatSwatches(); });

let catDeleteArmed = false;
let catDeleteTimer;
function disarmCatDelete() {
  catDeleteArmed = false;
  clearTimeout(catDeleteTimer);
  const b = $("catDeleteBtn");
  b.classList.remove("armed");
  b.textContent = t("sheet.deleteCategory");
}

function openCatSheet(cat, from = null) {
  ui.editingCatId = cat ? cat.id : null;
  ui.catFromSheet = from;
  ui.catColor = cat ? cat.color : S.nextFreeColor();
  $("catSheetTitle").textContent = t(cat ? "sheet.editCategory" : "sheet.newCategoryTitle");
  $("catName").value = cat ? S.catName(cat) : "";
  $("catBudget").value = cat && cat.budgetCents ? S.amountForInput(cat.budgetCents) : "";
  $("catMsg").textContent = "";
  $("catDeleteBtn").hidden = !cat || cat.id === S.OTHER;
  $("catOtherNote").hidden = !(cat && cat.id === S.OTHER);
  $("catDebtNote").hidden = !(cat && cat.id === S.DEBT);
  disarmCatDelete();
  renderCatSwatches();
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
  if (ui.catFromSheet === "entry" && $("sheet").open) { ui.category = cat.id; ui.catTouched = true; renderEntrySheet(); }
  if (ui.catFromSheet === "rec" && $("recSheet").open) { ui.recCategory = cat.id; renderRecSheet(); }
  renderAll();
  toast(t(ui.editingCatId ? "toast.catSaved" : "toast.catAdded", { name: S.catName(cat) }));
}

function onCatDelete() {
  const cat = D().categories.find((c) => c.id === ui.editingCatId);
  if (!cat || cat.id === S.OTHER) return;
  const used = D().expenses.filter((x) => x.categoryId === cat.id);
  const rules = D().recurring.filter((r) => r.categoryId === cat.id);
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
  rules.forEach((r) => { r.categoryId = S.OTHER; });
  if (ui.filter === cat.id) ui.filter = null;
  persist();
  $("catSheet").close();
  renderAll();
  toast(t("toast.catDeleted", { name: S.catName(cat) }), t("action.undo"), () => {
    D().categories.splice(idx, 0, cat);
    used.forEach((x) => { x.categoryId = cat.id; });
    rules.forEach((r) => { r.categoryId = cat.id; });
    persist();
    renderAll();
  });
}

/* ---------------- goal sheet ---------------- */

const renderGoalSwatches = () => swatchPicker($("goalSwatches"), ui.goalColor, (p) => { ui.goalColor = p; renderGoalSwatches(); });

function renderGoalMoney(g) {
  const box = $("goalMoney");
  box.hidden = !g;
  if (!g) return;
  const saved = S.goalSaved(g);
  $("goalSavedText").textContent = t("goal.progress", { saved: S.money(saved), target: S.money(g.targetCents), pct: Math.min(100, Math.round((saved / g.targetCents) * 100)) });
  const hist = $("goalHistory");
  hist.replaceChildren();
  [...g.contributions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).forEach((c) => hist.append(h("li", {},
    h("span", { text: S.fmtDate(c.date, { day: "numeric", month: "short", year: "numeric" }) }),
    h("span", { class: `num${c.cents > 0 ? " plus" : " minus"}`, text: (c.cents > 0 ? "+" : "−") + S.money(Math.abs(c.cents)) }))));
}

function openGoalSheet(goal, preset = {}) {
  ui.editingGoalId = goal ? goal.id : null;
  ui.goalColor = goal ? goal.color : (preset.emergency ? "c9" : "c3");
  $("goalSheetTitle").textContent = t(goal ? "goal.editTitle" : "goal.newTitle");
  $("goalName").value = goal ? goal.name : (preset.emergency ? t("goal.emergencyName") : "");
  $("goalTarget").value = goal ? S.amountForInput(goal.targetCents) : (preset.targetCents ? S.amountForInput(preset.targetCents) : "");
  $("goalDeadline").value = goal ? goal.deadline : "";
  $("goalEmergency").checked = goal ? goal.emergency : !!preset.emergency;
  $("goalMsg").textContent = "";
  $("goalAmount").value = "";
  $("goalAmount").placeholder = S.amountForInput(0);
  $("goalDeleteBtn").hidden = !goal;
  renderGoalSwatches();
  renderGoalMoney(goal);
  $("goalSheet").showModal();
  if (!goal) $("goalName").focus();
}

function onGoalSubmit(e) {
  e.preventDefault();
  const msg = $("goalMsg");
  const name = $("goalName").value.trim().slice(0, 40);
  if (!name) { msg.textContent = t("err.goalName"); $("goalName").focus(); return; }
  const target = S.parseAmount($("goalTarget").value);
  if (!(target > 0)) { msg.textContent = t("err.amount"); $("goalTarget").focus(); return; }
  const deadline = $("goalDeadline").value;
  if (deadline && deadline <= S.today()) { msg.textContent = t("err.deadline"); $("goalDeadline").focus(); return; }
  const fields = { name, targetCents: target, deadline: deadline || "", color: ui.goalColor, emergency: $("goalEmergency").checked };
  let g = ui.editingGoalId ? D().goals.find((x) => x.id === ui.editingGoalId) : null;
  if (g) Object.assign(g, fields);
  else { g = { id: S.uid(), contributions: [], createdAt: Date.now(), ...fields }; D().goals.push(g); }
  if (!persist()) return;
  $("goalSheet").close();
  renderAll();
  toast(t(ui.editingGoalId ? "toast.goalSaved" : "toast.goalAdded", { name }));
}

function moveGoalMoney(sign) {
  const g = D().goals.find((x) => x.id === ui.editingGoalId);
  if (!g) return;
  const cents = S.parseAmount($("goalAmount").value);
  if (!(cents > 0)) { $("goalMsg").textContent = t("err.amount"); $("goalAmount").focus(); return; }
  if (sign < 0 && cents > S.goalSaved(g)) { $("goalMsg").textContent = t("err.withdraw", { amount: S.money(S.goalSaved(g)) }); return; }
  g.contributions.push({ id: S.uid(), date: S.today(), cents: sign * cents });
  if (!persist()) return;
  $("goalAmount").value = "";
  $("goalMsg").textContent = "";
  renderGoalMoney(g);
  renderAll();
  toast(t(sign > 0 ? "toast.goalIn" : "toast.goalOut", { amount: S.money(cents), name: g.name }));
}

function deleteGoal() {
  const idx = D().goals.findIndex((x) => x.id === ui.editingGoalId);
  if (idx === -1) return;
  const [removed] = D().goals.splice(idx, 1);
  persist();
  $("goalSheet").close();
  renderAll();
  toast(t("toast.goalDeleted", { name: removed.name }), t("action.undo"), () => { D().goals.splice(idx, 0, removed); persist(); renderAll(); });
}

/* ---------------- recurring sheet ---------------- */

function renderRecSheet() {
  const income = ui.recType === "income";
  segmented($("recType"), [["expense", t("entry.expense")], ["income", t("entry.income")]], ui.recType, (v) => { ui.recType = v; renderRecSheet(); });
  $("recChipsLabel").textContent = t(income ? "sheet.source" : "sheet.category");
  $("recMethodField").hidden = income;
  if (income) sourceChips($("recChips"), ui.recSource, (s) => { ui.recSource = s; renderRecSheet(); });
  else categoryChips($("recChips"), ui.recCategory, (id) => { ui.recCategory = id; renderRecSheet(); }, () => openCatSheet(null, "rec"));
  updateRecHint();
}

function updateRecHint() {
  const start = $("recStart").value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) { $("recHint").textContent = ""; return; }
  const rule = { startDate: start, freq: $("recFreq").value };
  const past = ui.editingRecId ? 0 : F.datesBetween(rule, "", S.today()).length;
  $("recHint").textContent = `${F.freqLabel(rule)}. ${past ? plural(past, "rec.willAddOne", "rec.willAddMany") : t("rec.firstOn", { date: S.fmtDate(start, { day: "numeric", month: "long", year: "numeric" }) })}`;
}

function openRecSheet(rule) {
  ui.editingRecId = rule ? rule.id : null;
  ui.recType = rule ? rule.type : "expense";
  ui.recCategory = rule && rule.categoryId ? rule.categoryId : (D().categories.find((c) => c.id === "housing") || D().categories[0]).id;
  ui.recSource = rule && rule.source ? rule.source : "salary";
  $("recSheetTitle").textContent = t(rule ? "rec.editTitle" : "rec.newTitle");
  $("recAmount").value = rule ? S.amountForInput(rule.cents) : "";
  $("recAmount").placeholder = S.amountForInput(0);
  $("recNote").value = rule ? rule.note : "";
  fillSelect($("recMethod"), S.METHODS, "method");
  $("recMethod").value = rule ? rule.method : "transfer";
  fillSelect($("recFreq"), S.FREQUENCIES, "freq");
  $("recFreq").value = rule ? rule.freq : "monthly";
  $("recStart").value = rule ? rule.startDate : S.today();
  $("recStart").disabled = !!rule;
  $("recFreq").disabled = !!rule;
  $("recMsg").textContent = "";
  $("recCurSym").textContent = S.currencySymbol();
  $("recDeleteBtn").hidden = !rule;
  renderRecSheet();
  $("recSheet").showModal();
  if (!rule) $("recAmount").focus();
}

function onRecSubmit(e) {
  e.preventDefault();
  const msg = $("recMsg");
  const cents = S.parseAmount($("recAmount").value);
  if (!(cents > 0)) { msg.textContent = t("err.amount"); $("recAmount").focus(); return; }
  const start = $("recStart").value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) { msg.textContent = t("err.date"); $("recStart").focus(); return; }
  const income = ui.recType === "income";
  const fields = {
    type: ui.recType, cents, note: $("recNote").value.trim().slice(0, 120),
    categoryId: income ? null : ui.recCategory, source: income ? ui.recSource : null,
    method: income ? "other" : $("recMethod").value,
  };
  let added = 0;
  const editing = ui.editingRecId;
  if (editing) {
    Object.assign(D().recurring.find((r) => r.id === editing) || {}, fields);
  } else {
    D().recurring.push({ id: S.uid(), freq: $("recFreq").value, startDate: start, lastRun: "", ...fields });
    added = F.runRecurring();
  }
  if (!persist()) return;
  $("recSheet").close();
  renderAll();
  toast(editing ? t("toast.saved") : added ? plural(added, "toast.recAddedOne", "toast.recAddedMany") : t("toast.recSaved"));
}

function deleteRec() {
  const idx = D().recurring.findIndex((r) => r.id === ui.editingRecId);
  if (idx === -1) return;
  const [removed] = D().recurring.splice(idx, 1);
  persist();
  $("recSheet").close();
  renderAll();
  toast(t("toast.recDeleted"), t("action.undo"), () => { D().recurring.splice(idx, 0, removed); persist(); renderAll(); });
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
    prefs.backupSnoozeUntil = 0;
    S.savePrefs(prefs);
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
  if (!D().expenses.length && !D().income.length) { toast(t("toast.nothingToExport")); return; }
  const rows = [[t("csv.date"), t("csv.type"), t("csv.category"), t("csv.note"), t("csv.method"), t("csv.amount"), t("csv.currency")]];
  const all = [...D().expenses, ...D().income].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt);
  all.forEach((x) => rows.push([
    x.date, t(x.source ? "entry.income" : "entry.expense"), x.source ? sourceName(x.source) : S.catNameById(x.categoryId), x.note,
    x.source ? "" : t(`method.${x.method}`), ((x.source ? 1 : -1) * x.cents / 100).toFixed(2), D().settings.currency,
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
  const wasEmpty = D().expenses.length === 0 && D().income.length === 0;
  const catIds = new Set(D().categories.map((c) => c.id));
  incoming.categories.forEach((c) => {
    if (catIds.has(c.id)) return;
    const otherIdx = D().categories.findIndex((x) => x.id === S.OTHER);
    D().categories.splice(otherIdx === -1 ? D().categories.length : otherIdx, 0, c);
  });
  const merge = (key) => {
    const have = new Set(D()[key].map((x) => x.id));
    const add = incoming[key].filter((x) => !have.has(x.id));
    D()[key].push(...add);
    return add.length;
  };
  const added = merge("expenses") + merge("income");
  merge("recurring");
  merge("goals");
  if (wasEmpty) {
    Object.assign(D().settings, { currency: incoming.settings.currency, budgetCents: incoming.settings.budgetCents, emergencyMonths: incoming.settings.emergencyMonths });
    incoming.categories.forEach((c) => {
      const mine = D().categories.find((x) => x.id === c.id);
      if (mine) Object.assign(mine, { name: c.name, color: c.color, budgetCents: c.budgetCents });
    });
  }
  persist();
  renderAll();
  toast(added ? plural(added, "toast.restoredOne", "toast.restoredMany") : t("toast.restoredNone"));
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

function catchUpRecurring() {
  const n = F.runRecurring();
  if (n) { persist(); toast(plural(n, "toast.recAddedOne", "toast.recAddedMany")); }
}

function init() {
  applyStatic();

  $("addBtn").addEventListener("click", () => openEntrySheet(null));
  $("form").addEventListener("submit", onEntrySubmit);
  $("closeSheet").addEventListener("click", () => $("sheet").close());
  $("deleteBtn").addEventListener("click", deleteEditingEntry);
  $("note").addEventListener("input", () => {
    if (ui.entryType !== "expense" || ui.catTouched) return;
    const e = noteCategories().get($("note").value.trim().toLowerCase());
    if (!e) return;
    const best = [...e.cats.entries()].sort((a, b) => b[1] - a[1])[0][0];
    if (D().categories.some((c) => c.id === best) && best !== ui.category) { ui.category = best; renderEntrySheet(); }
  });

  $("catForm").addEventListener("submit", onCatSubmit);
  $("closeCatSheet").addEventListener("click", () => $("catSheet").close());
  $("catDeleteBtn").addEventListener("click", onCatDelete);

  $("goalForm").addEventListener("submit", onGoalSubmit);
  $("closeGoalSheet").addEventListener("click", () => $("goalSheet").close());
  $("goalAddMoney").addEventListener("click", () => moveGoalMoney(1));
  $("goalWithdraw").addEventListener("click", () => moveGoalMoney(-1));
  armed($("goalDeleteBtn"), () => t("goal.deleteConfirm"), deleteGoal);

  $("recForm").addEventListener("submit", onRecSubmit);
  $("closeRecSheet").addEventListener("click", () => $("recSheet").close());
  $("recStart").addEventListener("change", updateRecHint);
  $("recFreq").addEventListener("change", updateRecHint);
  armed($("recDeleteBtn"), () => t("rec.deleteConfirm"), deleteRec);

  ["sheet", "catSheet", "goalSheet", "recSheet"].forEach((id) => {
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

  window.addEventListener("storage", (e) => {
    if (e.key !== S.STORE_KEY) return;
    S.load();
    setLang(D().settings.lang);
    applyStatic();
    renderAll();
  });

  let resizeTimer;
  let lastWidth = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { if (ui.view === "reports") renderView(); }, 150);
  });

  // back from the background: a new day may have started and recurring items may be due
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    catchUpRecurring();
    renderAll();
  });

  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  const forgot = () => { wipeAll(); toast(t("toast.wiped")); };
  Lock.lockNow(forgot);
  Lock.watchBackground(forgot);

  const wantsAdd = new URLSearchParams(location.search).get("add") === "1";
  let start = location.hash.slice(1);
  if (start === "expenses") start = "activity";
  if (wantsAdd || !VIEWS.includes(start)) history.replaceState(null, "", `${location.pathname}#${VIEWS.includes(start) ? start : "home"}`);
  catchUpRecurring();
  route();
  showInstallCard();
  setupServiceWorker();
  if (wantsAdd) openEntrySheet(null);
}

init();
