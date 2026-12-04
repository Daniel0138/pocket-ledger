/* Pocket Ledger: screens, forms and wiring. */
import { t, setLang, applyStatic, LANGS } from "./i18n.js";
import * as S from "./store.js";
import { barChart, miniBars } from "./charts.js";
import { monthInsights } from "./insights.js";
import * as F from "./finance.js";
import * as Lock from "./lock.js";

const APP_VERSION = "4.0.1";
const VIEWS = ["home", "activity", "reports", "menu", "budgets", "accounts", "intelligence", "settings"];
const ALIASES = { expenses: "activity", plan: "intelligence", dashboard: "home", transactions: "activity", analytics: "reports" };
const SUBPAGES = ["budgets", "accounts", "intelligence", "settings"];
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
  // sections (same shapes as the tab bar)
  dashboard: "M4 3h6a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3h6a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 12h6a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1zM4 16h6a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z",
  transactions: "M8 3L4 7l4 4M4 7h16M16 21l4-4-4-4M20 17H4",
  analytics: "M4 21v-3M8 21v-6M12 21v-4M16 21v-7M20 21v-10M3 12l5-5 4 3 8-7M16 3h4v4",
  budgets: "M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20zM12 6a6 6 0 1 0 0 12 6 6 0 1 0 0-12zM12 10a2 2 0 1 0 0 4 2 2 0 1 0 0-4z",
  accounts: "M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4",
  intelligence: "M12 5a3 3 0 1 0-6 .1 4 4 0 0 0-2.5 5.8 4 4 0 0 0 .6 6.6A4 4 0 1 0 12 18zM9 13a4.5 4.5 0 0 0 3-4M6 5.1a3 3 0 0 0 .4 1.4M3.5 10.9a4 4 0 0 1 .6-.4M6 18a4 4 0 0 1-2-.5M12 13h4M12 18h6a2 2 0 0 1 2 2v1M12 8h8M16 8V5a2 2 0 0 1 2-2M16 12.5a.5.5 0 1 0 0 1 .5.5 0 1 0 0-1zM18 2.5a.5.5 0 1 0 0 1 .5.5 0 1 0 0-1zM20 20.5a.5.5 0 1 0 0 1 .5.5 0 1 0 0-1zM20 7.5a.5.5 0 1 0 0 1 .5.5 0 1 0 0-1z",
  settingsList: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5a2 2 0 1 0 0 4 2 2 0 1 0 0-4zM10 15a2 2 0 1 0 0 4 2 2 0 1 0 0-4z",
  // account types
  bank: "M3 21h18M5 21v-9M10 21v-9M14 21v-9M19 21v-9M2 10l10-7 10 7z",
  cash: "M3 6h18a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5zM6 12h.01M18 12h.01",
  card: "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM2 10h20M6 15h4",
  savings: "M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20zM12 6v12M15 9.5c-.6-1-1.7-1.5-3-1.5-1.7 0-3 .9-3 2.2 0 3 6 1.8 6 4.8 0 1.3-1.3 2.2-3.2 2.2-1.4 0-2.6-.6-3.1-1.7",
  investment: "M3 17l6-6 4 4 8-8M15 7h6v6",
  asset: "M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  transfer: "M8 3L4 7l4 4M4 7h16M16 21l4-4-4-4M20 17H4",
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
  // transactions & accounts
  txTab: "history",
  accountFilter: null,
  editingAcctId: null,
  acctType: "bank",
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

const isTransfer = (x) => !!x.fromId;
const isExpense = (x) => !!x.categoryId && !x.fromId;
const manyAccounts = () => D().accounts.length > 1;

function transferRow(x) {
  const name = x.note || t("transfer.title");
  return h("button", {
    class: "item", type: "button",
    "aria-label": t("aria.editExpense", { what: name, amount: S.money(x.cents) }),
    onclick: () => openEntrySheet(x),
  },
  h("span", { class: "dot transfer-dot" }),
  h("span", { class: "what" },
    h("b", { text: name }),
    h("small", { text: `${S.acctNameById(x.fromId)} → ${S.acctNameById(x.toId)}` })),
  h("span", { class: "amt num neutral", text: S.money(x.cents) }));
}

/* One row for an expense, an income entry or a transfer. */
function entryRow(x) {
  if (isTransfer(x)) return transferRow(x);
  const isIncome = !!x.source;
  const c = isIncome ? null : S.category(x.categoryId);
  const name = x.note || (isIncome ? sourceName(x.source) : S.catName(c));
  const where = manyAccounts() ? S.acctNameById(x.accountId) : null;
  const meta = isIncome ? [t("entry.income"), sourceName(x.source), where].filter(Boolean).join(" · ")
    : [S.catName(c), where || t(`method.${x.method}`)].join(" · ");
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
    const spent = S.sum(xs.filter(isExpense));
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
  ui.txTab = "history";
  ui.search = "";
  location.hash = "#activity";
}

/* ---------------- app bar ---------------- */

function backBtn(to) {
  return h("button", { class: "icon-btn", type: "button", "aria-label": t("nav.back"), onclick: () => {
    if (to) location.hash = `#${to}`;
    else if (history.length > 1) history.back();
    else location.hash = "#home";
  } }, icon("back"));
}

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
  } else {
    if (SUBPAGES.includes(ui.view)) bar.append(backBtn(ui.view === "settings" ? null : "menu"));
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
        linkBtn(t("action.change"), () => { location.hash = "#budgets"; })),
      h("div", { class: `budgetbar ${state}` }, h("i", { style: `width:${pct}%` })));
    if (isCur && left > 0) {
      const daysLeft = S.daysIn(m) - dayNow + 1;
      bBox.append(h("span", { class: "sub", text: t("budget.perDay", { amount: S.money(Math.floor(left / daysLeft)) }) }));
    }
  } else {
    bBox.append(h("div", { class: "budget-row" },
      h("span", { class: "sub", text: t("budget.none") }),
      linkBtn(t("action.setBudget"), () => { location.hash = "#budgets"; })));
  }
  summary.append(bBox);
  root.append(summary);

  // cash flow
  root.append(cashflowCard(m));

  // accounts / net worth
  const worth = S.netWorth();
  root.append(h("a", { class: "card link-card", href: "#accounts" },
    h("span", { class: "menu-icon" }, icon("accounts")),
    h("span", { class: "link-card-text" },
      h("small", { text: t(manyAccounts() ? "dash.netWorth" : "dash.balance") }),
      h("b", { class: `num${worth < 0 ? " minus" : ""}`, text: (worth < 0 ? "−" : "") + S.money(Math.abs(worth)) }),
      h("span", { class: "sub", text: plural(D().accounts.length, "dash.accountsOne", "dash.accountsMany") })),
    icon("chevR")));

  // intelligence teaser
  const hs = F.healthScore();
  const recs = F.recommendations();
  if (hs.score != null || recs.length) {
    const intel = card(cardHead(t("tab.intelligence"), linkBtn(t("action.seeAll"), () => { location.hash = "#intelligence"; })));
    if (hs.score != null) {
      intel.append(h("a", { class: "health-mini", href: "#intelligence" },
        scoreRing(hs, 56),
        h("span", { class: "health-mini-text" },
          h("small", { text: t("health.title") }),
          h("b", { text: t(`health.level.${hs.level}`) }),
          h("span", { class: "sub", text: t("health.miniHint") }))));
    }
    if (recs.length) intel.append(insightList(recs.slice(0, 2)));
    root.append(intel);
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

/* ---------------- Transactions ---------------- */

function renderActivity() {
  const root = $("view-activity");
  root.replaceChildren();
  const seg = h("div", { class: "segmented", role: "tablist", "aria-label": t("tab.activity") });
  segmented(seg, [["history", t("tx.history")], ["recurring", t("rec.title")]], ui.txTab, (v) => { ui.txTab = v; renderActivity(); });
  root.append(seg);
  if (ui.txTab === "recurring") { root.append(recurringCard()); return; }

  const items = S.inMonth(ui.month);
  const incomes = S.incomeInMonth(ui.month);
  const transfers = S.transfersInMonth(ui.month);
  const present = S.byCategory(items).map(([id]) => id);
  if (ui.filter && !["income", "transfer"].includes(ui.filter) && !present.includes(ui.filter)) present.unshift(ui.filter);

  const search = h("input", { id: "search", type: "search", placeholder: t("expenses.search"), "aria-label": t("expenses.search"), autocomplete: "off" });
  search.value = ui.search;
  search.addEventListener("input", () => { ui.search = search.value; renderActivityList(); });

  const chips = h("div", { class: "filter-chips", role: "group", "aria-label": t("expenses.filter") });
  const chip = (id, label, color) => h("button", {
    class: "chip", type: "button", "aria-pressed": String(ui.filter === id),
    onclick: () => { ui.filter = ui.filter === id && id ? null : id; renderActivity(); },
  }, color ? dot(color) : null, label);
  chips.append(chip(null, t("expenses.all")));
  if (incomes.length || ui.filter === "income") chips.append(chip("income", t("entry.income"), "var(--brand)"));
  if (transfers.length || ui.filter === "transfer") chips.append(chip("transfer", t("transfer.plural"), "var(--titanium)"));
  present.forEach((id) => chips.append(chip(id, S.catNameById(id), S.catColorById(id))));

  const top = [search];
  if (manyAccounts()) {
    const sel = h("select", { id: "acctFilter", class: "acct-filter", "aria-label": t("sheet.account") });
    sel.append(new Option(t("tx.allAccounts"), ""));
    D().accounts.forEach((a) => sel.append(new Option(S.acctName(a), a.id, false, a.id === ui.accountFilter)));
    sel.addEventListener("change", () => { ui.accountFilter = sel.value || null; renderActivityList(); });
    top.push(sel);
  }
  root.append(card(h("div", { class: "search-row" }, top), chips, h("p", { class: "sub", id: "listSummary" }), h("div", { id: "activityList" })));
  renderActivityList();
}

function renderActivityList() {
  const box = $("activityList");
  if (!box) return;
  box.replaceChildren();
  const q = ui.search.trim().toLowerCase();
  const f = ui.filter;
  const acct = ui.accountFilter;
  const hit = (...texts) => !q || texts.some((s2) => String(s2).toLowerCase().includes(q));
  let list = [];
  if (!f || (f !== "income" && f !== "transfer")) {
    list = S.inMonth(ui.month).filter((x) => !f || x.categoryId === f)
      .filter((x) => !acct || x.accountId === acct)
      .filter((x) => hit(x.note, S.catNameById(x.categoryId), t(`method.${x.method}`)));
  }
  if (!f || f === "income") {
    list = list.concat(S.incomeInMonth(ui.month).filter((x) => !acct || x.accountId === acct)
      .filter((x) => hit(x.note, sourceName(x.source))));
  }
  if (!f || f === "transfer") {
    list = list.concat(S.transfersInMonth(ui.month).filter((x) => !acct || x.fromId === acct || x.toId === acct)
      .filter((x) => hit(x.note, S.acctNameById(x.fromId), S.acctNameById(x.toId), t("transfer.title"))));
  }
  list.sort(newestFirst);
  const spent = S.sum(list.filter(isExpense));
  const earned = S.sum(list.filter((x) => x.source));
  const bits = [];
  if (spent) bits.push(t("activity.spent", { amount: S.money(spent) }));
  if (earned) bits.push(t("activity.earned", { amount: S.money(earned) }));
  $("listSummary").textContent = bits.join(" · ");
  if (!list.length) {
    const monthL = S.monthName(ui.month, { month: "long" });
    box.append(h("p", { class: "empty", text: q || f || acct ? t("expenses.noMatch", { month: monthL })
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

function recurringCard() {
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
  return recCard;
}

function goalsCard() {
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
  return goalCard;
}

/* ---------------- Dashboard cash flow ---------------- */

function svgEl(tag, attrs) {
  const e = document.createElementNS(SVGNS, tag);
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  return e;
}

function cashflowCard(m) {
  const series = F.cashflow(m, 6);
  const cur = series[series.length - 1];
  const net = cur.inc - cur.out;
  const readout = h("p", { class: "readout", "aria-live": "polite" });
  const describe = (x) => t("cash.readout", { month: S.monthName(x.m, { month: "long" }), inc: S.money(x.inc), out: S.money(x.out), net: (x.inc - x.out < 0 ? "−" : "+") + S.money(Math.abs(x.inc - x.out)) });
  readout.textContent = t("chart.tapHint");

  const W = 320, H = 130, top = 8, bottom = 20, gap = 4;
  const max = Math.max(1, ...series.flatMap((x) => [x.inc, x.out]));
  const gw = W / series.length;
  const bw = Math.min(16, (gw - 18) / 2);
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, class: "chart cashflow", role: "img", "aria-label": t("aria.cashflow") });
  [0.5, 1].forEach((f) => svg.append(svgEl("line", { x1: 0, x2: W, y1: top + (H - top - bottom) * (1 - f), y2: top + (H - top - bottom) * (1 - f), class: "grid" })));
  svg.append(svgEl("line", { x1: 0, x2: W, y1: H - bottom, y2: H - bottom, class: "axis" }));
  const groups = [];
  series.forEach((x, i) => {
    const cx = gw * i + gw / 2;
    const g = svgEl("g", { class: i === series.length - 1 ? "cf-group on" : "cf-group" });
    [[x.inc, "cf-in", cx - bw - gap / 2], [x.out, "cf-out", cx + gap / 2]].forEach(([v, cls, bx]) => {
      const bh = v ? Math.max(3, ((H - top - bottom) * v) / max) : 0;
      if (bh) g.append(svgEl("rect", { x: bx, y: H - bottom - bh, width: bw, height: bh, rx: 3, class: cls }));
    });
    const label = svgEl("text", { x: cx, y: H - 5, "text-anchor": "middle", class: "tick" });
    label.textContent = S.monthName(x.m, { month: "short" }).replace(".", "");
    g.append(label);
    const hitbox = svgEl("rect", { x: gw * i, y: 0, width: gw, height: H, class: "hit" });
    hitbox.addEventListener("click", () => {
      groups.forEach((gg, j) => gg.classList.toggle("on", j === i));
      readout.textContent = describe(x);
    });
    g.append(hitbox);
    groups.push(g);
    svg.append(g);
  });

  return card(cardHead(t("cash.title"), linkBtn(t("action.seeReports"), () => { ui.period = "month"; location.hash = "#reports"; })),
    h("div", { class: "flow cash-flow" },
      h("div", {}, h("small", { text: t("cash.in") }), h("b", { class: "num plus", text: S.money(cur.inc) })),
      h("div", {}, h("small", { text: t("cash.out") }), h("b", { class: "num", text: S.money(cur.out) })),
      h("div", {}, h("small", { text: t("cash.net") }), h("b", { class: `num${net < 0 ? " minus" : " plus"}`, text: (net < 0 ? "−" : "+") + S.money(Math.abs(net)) }))),
    h("div", { class: "legend" }, h("span", {}, h("i", { class: "lg-in" }), t("cash.in")), h("span", {}, h("i", { class: "lg-out" }), t("cash.out"))),
    svg, readout);
}

/* ---------------- Budgets ---------------- */

function renderBudgets() {
  const root = $("view-budgets");
  root.replaceChildren();
  const m = ui.month;
  const isCur = m === curMonth();
  root.append(periodNav(S.monthName(m),
    () => { ui.month = S.addMonths(m, -1); renderBudgets(); },
    () => { ui.month = S.addMonths(m, 1); renderBudgets(); },
    () => { ui.month = curMonth(); renderBudgets(); }));

  const s = D().settings;
  const items = S.inMonth(m);
  const total = S.sum(items);
  const hero = h("section", { class: "card summary" },
    h("span", { class: "eyebrow", text: t("budgets.monthly") }));
  if (s.budgetCents > 0) {
    const left = s.budgetCents - total;
    const pct = Math.min(100, (total / s.budgetCents) * 100);
    const state = left < 0 ? "over" : pct >= 80 ? "warn" : "";
    hero.append(h("span", { class: "total num", text: S.money(Math.abs(left)) }),
      h("span", { class: `sub${state ? " status " + state : ""}`, text: left >= 0 ? t("budgets.leftOf", { budget: S.money(s.budgetCents) }) : t("budgets.overBy", { budget: S.money(s.budgetCents) }) }),
      h("div", { class: `budgetbar ${state}` }, h("i", { style: `width:${pct}%` })),
      h("span", { class: "sub", text: t("budgets.spentSoFar", { amount: S.money(total), pct: Math.round((total / s.budgetCents) * 100) }) }));
    if (isCur && left > 0) {
      const daysLeft = S.daysIn(m) - S.dayOfMonth(S.today()) + 1;
      hero.append(h("span", { class: "sub", text: t("budget.perDay", { amount: S.money(Math.floor(left / daysLeft)) }) }));
    }
  } else {
    hero.append(h("span", { class: "total num", text: S.money(total) }), h("span", { class: "sub", text: t("budgets.noLimit") }));
  }
  const input = h("input", { id: "budgetInput", type: "text", inputmode: "decimal", autocomplete: "off", placeholder: t("settings.noBudget") });
  input.value = s.budgetCents ? S.amountForInput(s.budgetCents) : "";
  input.addEventListener("change", () => {
    const raw = input.value.trim();
    const cents = raw ? S.parseAmount(raw) : 0;
    if (raw && !(cents > 0)) { toast(t("err.amount")); return; }
    s.budgetCents = cents > 0 ? cents : 0;
    persist();
    renderBudgets();
    toast(s.budgetCents ? t("toast.budgetSaved", { amount: S.money(s.budgetCents) }) : t("toast.budgetRemoved"));
  });
  hero.append(h("div", { class: "field hero-field" }, h("label", { for: "budgetInput", text: t("budgets.limitLabel") }), input));
  root.append(hero);

  // category limits
  const spent = new Map(S.byCategory(items));
  const rows = h("div", { class: "cats" });
  const cats = [...D().categories].sort((a, b) => (b.budgetCents > 0) - (a.budgetCents > 0) || (spent.get(b.id) || 0) - (spent.get(a.id) || 0));
  cats.forEach((c) => {
    const v = spent.get(c.id) || 0;
    const row = h("button", { class: "cat", type: "button", "aria-label": t("budgets.editLimit", { cat: S.catName(c) }), onclick: () => openCatSheet(c) },
      dot(S.catColor(c)),
      h("span", { class: "cat-name", text: S.catName(c) }),
      h("span", { class: "num", text: S.money(v) }),
      h("span", { class: "pct num", text: "" }));
    if (c.budgetCents > 0) {
      const pct = (v / c.budgetCents) * 100;
      const state = pct > 100 ? "over" : pct >= 80 ? "warn" : "";
      row.lastChild.textContent = `${Math.round(pct)}%`;
      row.append(h("span", { class: "cat-budget" },
        h("span", { class: `budgetbar small ${state}` }, h("i", { style: `width:${Math.min(100, pct)}%` })),
        h("small", { class: state ? `status ${state}` : "",
          text: pct > 100 ? t("budget.catOver", { amount: S.money(v - c.budgetCents), budget: S.money(c.budgetCents) })
            : t("budget.catLeft", { amount: S.money(c.budgetCents - v), budget: S.money(c.budgetCents) }) })));
    } else {
      row.append(h("span", { class: "cat-budget" }, h("small", { class: "set-limit", text: t("budgets.setLimit") })));
    }
    rows.append(row);
  });
  const limited = D().categories.filter((c) => c.budgetCents > 0);
  const outside = S.sum(items.filter((x) => !limited.some((c) => c.id === x.categoryId)));
  root.append(card(cardHead(t("budgets.categoryLimits")),
    h("p", { class: "hint", text: limited.length ? t("budgets.outside", { amount: S.money(outside) }) : t("budgets.limitsHint") }),
    rows));

  root.append(goalsCard());
}

/* ---------------- Accounts ---------------- */

const ACCT_GROUPS = [["everyday", ["bank", "cash"]], ["cards", ["card"]], ["saving", ["savings", "investment"]], ["assets", ["asset"]]];

function accountRow(a) {
  const bal = S.accountBalance(a);
  const owed = S.isLiability(a);
  const text = owed ? (bal < 0 ? t("acct.owed", { amount: S.money(-bal) }) : S.money(bal)) : (bal < 0 ? "−" : "") + S.money(Math.abs(bal));
  return h("button", { class: "acct-row", type: "button", onclick: () => openAcctSheet(a) },
    h("span", { class: "menu-icon" }, icon(a.type)),
    h("span", { class: "what" }, h("b", { text: S.acctName(a) }), h("small", { text: t(`acct.type.${a.type}`) })),
    h("span", { class: `amt num${bal < 0 ? " minus" : ""}`, text }));
}

function renderAccounts() {
  const root = $("view-accounts");
  root.replaceChildren();
  const all = D().accounts;
  const bal = all.map((a) => S.accountBalance(a));
  const assets = bal.filter((v) => v > 0).reduce((x, y) => x + y, 0);
  const owed = -bal.filter((v) => v < 0).reduce((x, y) => x + y, 0) || 0;
  const worth = assets - owed;
  root.append(h("section", { class: "card summary" },
    h("span", { class: "eyebrow", text: t("dash.netWorth") }),
    h("span", { class: "total num", text: (worth < 0 ? "−" : "") + S.money(Math.abs(worth)) }),
    h("div", { class: "flow" },
      h("div", {}, h("small", { text: t("acct.assets") }), h("b", { class: "num plus", text: S.money(assets) })),
      h("div", {}, h("small", { text: t("acct.liabilities") }), h("b", { class: `num${owed ? " minus" : ""}`, text: S.money(owed) })))));

  root.append(h("div", { class: "row2" },
    h("button", { class: "secondary with-icon", type: "button", onclick: () => {
      if (!manyAccounts()) { toast(t("transfer.needTwo")); openAcctSheet(null); return; }
      openEntrySheet(null, "transfer");
    } }, icon("transfer"), t("transfer.action")),
    h("button", { class: "secondary with-icon", type: "button", onclick: () => openAcctSheet(null) }, icon("plus"), t("acct.add"))));

  ACCT_GROUPS.forEach(([key, types]) => {
    const list = all.filter((a) => types.includes(a.type));
    if (!list.length) return;
    const subtotal = list.reduce((x, a) => x + S.accountBalance(a), 0);
    root.append(card(cardHead(t(`acct.group.${key}`), h("span", { class: `num sub${subtotal < 0 ? " minus" : ""}`, text: (subtotal < 0 ? "−" : "") + S.money(Math.abs(subtotal)) })),
      h("div", { class: "acct-list" }, list.map(accountRow))));
  });
  root.append(h("p", { class: "hint small center", text: t("acct.footnote") }));
}

/* ---------------- Intelligence ---------------- */

function renderIntelligence() {
  const root = $("view-intelligence");
  root.replaceChildren();
  root.append(h("p", { class: "hint intro", text: t("intel.intro") }));
  root.append(healthCard());

  const fc = F.forecast();
  const monthL = S.monthName(fc.month, { month: "long" });
  const stats = [
    [t("intel.fc.spending"), S.money(fc.spending), t("intel.fc.soFar", { amount: S.money(fc.spent) })],
    [t("intel.fc.income"), S.money(fc.income), fc.recIn ? t("intel.fc.scheduled", { amount: S.money(fc.recIn) }) : ""],
    [t("intel.fc.net"), (fc.net < 0 ? "−" : "+") + S.money(Math.abs(fc.net)), fc.income ? t("intel.fc.rate", { pct: Math.round((fc.net / fc.income) * 100) }) : t("health.needIncome")],
    [t("intel.fc.balance"), (fc.liquidEnd < 0 ? "−" : "") + S.money(Math.abs(fc.liquidEnd)), t("intel.fc.now", { amount: (fc.liquidNow < 0 ? "−" : "") + S.money(Math.abs(fc.liquidNow)) })],
  ];
  root.append(card(cardHead(t("intel.fc.title", { month: monthL })),
    statGrid(stats),
    h("p", { class: "hint", text: t("intel.fc.basis", { perDay: S.money(fc.perDay), days: fc.daysLeft, rec: S.money(fc.recOut) }) })));

  const recs = F.recommendations();
  root.append(card(cardHead(t("intel.recTitle")),
    recs.length ? insightList(recs) : h("p", { class: "empty", text: t("intel.noRecs") })));

  const ins = monthInsights(curMonth());
  if (ins.length) root.append(card(cardHead(t("intel.patterns")), insightList(ins)));
  root.append(h("p", { class: "hint small center", text: t("health.disclaimer") }));
}

/* ---------------- Menu ---------------- */

const MENU = [["home", "dashboard"], ["activity", "transactions"], ["reports", "analytics"], ["budgets", "budgets"], ["accounts", "accounts"], ["intelligence", "intelligence"]];

function menuRow(view, ic, title, sub) {
  return h("a", { class: "menu-row", href: `#${view}` },
    h("span", { class: "menu-icon" }, icon(ic)),
    h("span", { class: "menu-text" }, h("b", { text: title }), h("small", { text: sub })),
    icon("chevR"));
}

function renderMenu() {
  const root = $("view-menu");
  root.replaceChildren();
  root.append(h("nav", { class: "card menu", "aria-label": t("tab.menu") },
    MENU.map(([view, ic]) => menuRow(view, ic, t(`tab.${view}`), t(`menu.${view}`)))));
  root.append(h("nav", { class: "card menu" }, menuRow("settings", "settingsList", t("tab.settings"), t("menu.settings"))));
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
  const emergency = select("emergencySelect", [3, 6, 12].map((n) => [n, t("settings.months", { n })]), s.emergencyMonths, (v) => { s.emergencyMonths = Number(v); persist(); });

  root.append(card(cardHead(t("settings.preferences")),
    h("div", { class: "row2" }, field("langSelect", t("settings.language"), lang), field("currencySelect", t("settings.currency"), cur)),
    h("div", { class: "row2" }, field("weekSelect", t("settings.weekStart"), week), field("emergencySelect", t("settings.emergencyTarget"), emergency))));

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

/* ---------------- render dispatch ---------------- */

function renderView() {
  if (ui.view === "home") renderHome();
  else if (ui.view === "activity") renderActivity();
  else if (ui.view === "reports") renderReports();
  else if (ui.view === "menu") renderMenu();
  else if (ui.view === "budgets") renderBudgets();
  else if (ui.view === "accounts") renderAccounts();
  else if (ui.view === "intelligence") renderIntelligence();
  else renderSettings();
}

function renderAll() {
  renderAppbar();
  renderView();
}

function route() {
  let v = location.hash.slice(1);
  v = ALIASES[v] || v; // older links
  ui.view = VIEWS.includes(v) ? v : "home";
  const tabFor = SUBPAGES.includes(ui.view) ? "menu" : ui.view;
  VIEWS.forEach((name) => { $(`view-${name}`).hidden = name !== ui.view; });
  document.querySelectorAll(".tab[data-view]").forEach((a) => {
    if (a.dataset.view === tabFor) a.setAttribute("aria-current", "page");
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

function accountOptions(sel, selected) {
  sel.replaceChildren();
  D().accounts.forEach((a) => sel.append(new Option(S.acctName(a), a.id, false, a.id === selected)));
  if (D().accounts.some((a) => a.id === selected)) sel.value = selected;
}
const defaultAccount = () => (D().accounts.some((a) => a.id === prefs.lastAccount) ? prefs.lastAccount : D().accounts[0].id);

function renderEntrySheet() {
  const type = ui.entryType;
  const income = type === "income";
  const transfer = type === "transfer";
  const editing = !!ui.editingId;
  const titles = { expense: ["sheet.addTitle", "sheet.editTitle", "action.addExpense", "sheet.deleteExpense"],
    income: ["sheet.addIncome", "sheet.editIncome", "action.addIncome", "sheet.deleteIncome"],
    transfer: ["transfer.addTitle", "transfer.editTitle", "transfer.action", "transfer.delete"] }[type];
  $("sheetTitle").textContent = t(titles[editing ? 1 : 0]);
  $("saveBtn").textContent = t(editing ? "action.saveChanges" : titles[2]);
  $("deleteBtn").textContent = t(titles[3]);
  $("entryType").hidden = editing;
  const types = [["expense", t("entry.expense")], ["income", t("entry.income")]];
  if (manyAccounts()) types.push(["transfer", t("transfer.title")]);
  segmented($("entryType"), types, type, (v) => { ui.entryType = v; renderEntrySheet(); });
  $("chipsField").hidden = transfer;
  $("transferFields").hidden = !transfer;
  $("accountField").hidden = transfer || !manyAccounts();
  $("methodField").hidden = income || transfer;
  $("note").placeholder = t(transfer ? "transfer.notePh" : "sheet.notePh");
  $("chipsLabel").textContent = t(income ? "sheet.source" : "sheet.category");
  if (income) sourceChips($("catChips"), ui.source, (s2) => { ui.source = s2; renderEntrySheet(); });
  else if (!transfer) {
    categoryChips($("catChips"), ui.category, (id) => { ui.category = id; ui.catTouched = true; renderEntrySheet(); },
      () => openCatSheet(null, "entry"));
  }

  // quick add
  const quick = $("quickAdd");
  quick.replaceChildren();
  const combos = type === "expense" && !editing ? quickCombos() : [];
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
  const kind = entry ? (isTransfer(entry) ? "transfer" : entry.source ? "income" : "expense") : (type || "expense");
  ui.entryType = kind === "transfer" && !manyAccounts() ? "expense" : kind;
  ui.editingId = entry ? entry.id : null;
  ui.catTouched = !!entry;
  const lastCat = D().categories.some((c) => c.id === prefs.lastCategory) ? prefs.lastCategory : D().categories[0].id;
  ui.category = entry && kind === "expense" ? entry.categoryId : lastCat;
  ui.source = entry && kind === "income" ? entry.source : (prefs.lastSource || "salary");
  $("amount").value = entry ? S.amountForInput(entry.cents) : "";
  $("amount").placeholder = S.amountForInput(0);
  $("note").value = entry ? entry.note : "";
  $("date").value = entry ? entry.date : (ui.month === curMonth() ? S.today() : `${ui.month}-01`);
  fillSelect($("method"), S.METHODS, "method");
  $("method").value = entry && kind === "expense" ? entry.method : (prefs.lastMethod || "card");
  const acct = entry && entry.accountId ? entry.accountId : (ui.accountFilter || defaultAccount());
  accountOptions($("account"), acct);
  const accts = D().accounts;
  const from = entry && kind === "transfer" ? entry.fromId : acct;
  const to = entry && kind === "transfer" ? entry.toId : (accts.find((a) => a.id !== from) || accts[0]).id;
  accountOptions($("fromAcct"), from);
  accountOptions($("toAcct"), to);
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
    date: ui.month === curMonth() ? S.today() : $("date").value || S.today(), method: last.method, recurringId: null,
    accountId: D().accounts.some((a) => a.id === last.accountId) ? last.accountId : defaultAccount() };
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

const listFor = (type) => (type === "income" ? D().income : type === "transfer" ? D().transfers : D().expenses);

function onEntrySubmit(e) {
  e.preventDefault();
  const msg = $("formMsg");
  const cents = S.parseAmount($("amount").value);
  if (!(cents > 0)) { msg.textContent = t("err.amount"); $("amount").focus(); return; }
  if (cents >= 1e12) { msg.textContent = t("err.tooLarge"); $("amount").focus(); return; }
  const date = $("date").value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { msg.textContent = t("err.date"); $("date").focus(); return; }
  const note = $("note").value.trim().slice(0, 120);
  const type = ui.entryType;
  const editing = ui.editingId;
  const accountId = $("account").value || defaultAccount();
  let rec;
  if (type === "transfer") {
    const fromId = $("fromAcct").value;
    const toId = $("toAcct").value;
    if (fromId === toId) { msg.textContent = t("err.sameAccount"); $("toAcct").focus(); return; }
    rec = { cents, fromId, toId, note, date };
  } else if (type === "income") {
    rec = { cents, source: ui.source, note, date, accountId };
    prefs.lastSource = ui.source;
    prefs.lastAccount = accountId;
  } else {
    rec = { cents, categoryId: ui.category, note, date, method: $("method").value, accountId };
    prefs.lastCategory = rec.categoryId;
    prefs.lastMethod = rec.method;
    prefs.lastAccount = accountId;
  }
  const list = listFor(type);
  if (editing) Object.assign(list.find((x) => x.id === editing) || {}, rec);
  else list.push({ id: S.uid(), createdAt: Date.now(), ...(type === "transfer" ? {} : { recurringId: null }), ...rec });
  S.savePrefs(prefs);
  if (!persist()) return;
  $("sheet").close();
  ui.month = date.slice(0, 7);
  renderAll();
  if (editing) toast(t("toast.saved"));
  else if (type === "transfer") toast(t("toast.transferAdded", { amount: S.money(cents), from: S.acctNameById(rec.fromId), to: S.acctNameById(rec.toId) }));
  else toast(t(type === "income" ? "toast.addedIncome" : "toast.added", { amount: S.money(cents), cat: type === "income" ? sourceName(ui.source) : S.catNameById(ui.category) }));
}

function deleteEditingEntry() {
  const type = ui.entryType;
  const list = listFor(type);
  const idx = list.findIndex((x) => x.id === ui.editingId);
  if (idx === -1) return;
  const [removed] = list.splice(idx, 1);
  persist();
  $("sheet").close();
  renderAll();
  const what = removed.note || (type === "income" ? sourceName(removed.source) : type === "transfer" ? t("transfer.title") : S.catNameById(removed.categoryId));
  toast(t("toast.deleted", { what }), t("action.undo"), () => { list.push(removed); persist(); renderAll(); });
}

/* ---------------- account sheet ---------------- */

function renderAcctSheet() {
  const box = $("acctTypes");
  box.replaceChildren();
  S.ACCOUNT_TYPES.forEach((ty) => box.append(h("button", {
    class: "chip", type: "button", role: "radio", "aria-checked": String(ty === ui.acctType),
    onclick: () => { ui.acctType = ty; renderAcctSheet(); },
  }, icon(ty), t(`acct.type.${ty}`))));
  const card = ui.acctType === "card";
  $("acctBalanceLabel").textContent = t(card ? "acct.owedToday" : "acct.balanceToday");
  $("acctBalanceHint").textContent = t(card ? "acct.owedHint" : "acct.balanceHint");
}

let acctDeleteArmed = false;
let acctDeleteTimer;
function disarmAcctDelete() {
  acctDeleteArmed = false;
  clearTimeout(acctDeleteTimer);
  $("acctDeleteBtn").classList.remove("armed");
  $("acctDeleteBtn").textContent = t("acct.delete");
}

function openAcctSheet(a) {
  ui.editingAcctId = a ? a.id : null;
  ui.acctType = a ? a.type : "bank";
  $("acctSheetTitle").textContent = t(a ? "acct.editTitle" : "acct.newTitle");
  $("acctName").value = a ? S.acctName(a) : "";
  const bal = a ? S.accountBalance(a) : 0;
  const shown = a && a.type === "card" ? -bal : bal;
  $("acctBalance").value = a ? (shown < 0 ? "-" : "") + S.amountForInput(Math.abs(shown)) : "";
  $("acctBalance").placeholder = S.amountForInput(0);
  $("acctCurSym").textContent = S.currencySymbol();
  $("acctMsg").textContent = "";
  $("acctTxBtn").hidden = !a;
  $("acctDeleteBtn").hidden = !a || D().accounts.length < 2;
  disarmAcctDelete();
  renderAcctSheet();
  $("acctSheet").showModal();
  if (!a) $("acctName").focus();
}

function onAcctSubmit(e) {
  e.preventDefault();
  const msg = $("acctMsg");
  const name = $("acctName").value.trim().slice(0, 30);
  if (!name) { msg.textContent = t("err.acctName"); $("acctName").focus(); return; }
  const raw = $("acctBalance").value.trim();
  const negative = /^[-−]/.test(raw);
  const abs = raw.replace(/^[-−]\s*/, "") ? S.parseAmount(raw.replace(/^[-−]\s*/, "")) : 0;
  if (raw.replace(/^[-−]\s*/, "") && !(abs >= 0)) { msg.textContent = t("err.amount"); $("acctBalance").focus(); return; }
  let target = (negative ? -1 : 1) * (abs || 0);
  if (ui.acctType === "card") target = -target; // entered as amount owed
  let a = ui.editingAcctId ? D().accounts.find((x) => x.id === ui.editingAcctId) : null;
  const defaultName = a ? S.acctName({ ...a, name: "" }) : null;
  if (a) {
    a.name = name === defaultName ? "" : name;
    a.type = ui.acctType;
    a.openingCents = target - S.accountFlow(a.id);
  } else {
    a = { id: S.uid(), name, type: ui.acctType, openingCents: target, createdAt: Date.now() };
    D().accounts.push(a);
  }
  if (!persist()) return;
  $("acctSheet").close();
  renderAll();
  toast(t(ui.editingAcctId ? "toast.acctSaved" : "toast.acctAdded", { name: S.acctName(a) }));
}

function onAcctDelete() {
  const a = D().accounts.find((x) => x.id === ui.editingAcctId);
  if (!a || D().accounts.length < 2) return;
  const heir = D().accounts.find((x) => x.id !== a.id);
  const moved = [...D().expenses, ...D().income, ...D().recurring].filter((x) => x.accountId === a.id);
  const transfers = D().transfers.filter((x) => x.fromId === a.id || x.toId === a.id);
  const b = $("acctDeleteBtn");
  if (!acctDeleteArmed) {
    acctDeleteArmed = true;
    b.classList.add("armed");
    b.textContent = moved.length || transfers.length
      ? t("acct.deleteConfirmMove", { n: moved.length, name: S.acctName(heir), t: transfers.length })
      : t("sheet.deleteConfirmEmpty");
    acctDeleteTimer = setTimeout(disarmAcctDelete, 5000);
    return;
  }
  disarmAcctDelete();
  const idx = D().accounts.indexOf(a);
  D().accounts.splice(idx, 1);
  moved.forEach((x) => { x.accountId = heir.id; });
  D().transfers = D().transfers.filter((x) => !transfers.includes(x));
  if (ui.accountFilter === a.id) ui.accountFilter = null;
  if (prefs.lastAccount === a.id) { prefs.lastAccount = heir.id; S.savePrefs(prefs); }
  persist();
  $("acctSheet").close();
  renderAll();
  toast(t("toast.acctDeleted", { name: S.acctName(a) }), t("action.undo"), () => {
    D().accounts.splice(idx, 0, a);
    moved.forEach((x) => { x.accountId = a.id; });
    D().transfers.push(...transfers);
    persist();
    renderAll();
  });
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
  accountOptions($("recAccount"), rule && rule.accountId ? rule.accountId : defaultAccount());
  $("recAccountField").hidden = !manyAccounts();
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
    accountId: $("recAccount").value || defaultAccount(),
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
  if (!D().expenses.length && !D().income.length && !D().transfers.length) { toast(t("toast.nothingToExport")); return; }
  const rows = [[t("csv.date"), t("csv.type"), t("csv.category"), t("csv.note"), t("csv.method"), t("csv.account"), t("csv.amount"), t("csv.currency")]];
  const all = [...D().expenses, ...D().income, ...D().transfers].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt);
  all.forEach((x) => {
    if (isTransfer(x)) {
      rows.push([x.date, t("transfer.title"), "", x.note, "", `${S.acctNameById(x.fromId)} → ${S.acctNameById(x.toId)}`, (x.cents / 100).toFixed(2), D().settings.currency]);
      return;
    }
    rows.push([
      x.date, t(x.source ? "entry.income" : "entry.expense"), x.source ? sourceName(x.source) : S.catNameById(x.categoryId), x.note,
      x.source ? "" : t(`method.${x.method}`), S.acctNameById(x.accountId), ((x.source ? 1 : -1) * x.cents / 100).toFixed(2), D().settings.currency,
    ]);
  });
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
  const acctIds = new Set(D().accounts.map((a) => a.id));
  incoming.accounts.forEach((a) => { if (!acctIds.has(a.id)) D().accounts.push(a); });
  const merge = (key) => {
    const have = new Set(D()[key].map((x) => x.id));
    const add = incoming[key].filter((x) => !have.has(x.id));
    D()[key].push(...add);
    return add.length;
  };
  const added = merge("expenses") + merge("income");
  merge("recurring");
  merge("goals");
  merge("transfers");
  if (wasEmpty) {
    Object.assign(D().settings, { currency: incoming.settings.currency, budgetCents: incoming.settings.budgetCents, emergencyMonths: incoming.settings.emergencyMonths });
    incoming.categories.forEach((c) => {
      const mine = D().categories.find((x) => x.id === c.id);
      if (mine) Object.assign(mine, { name: c.name, color: c.color, budgetCents: c.budgetCents });
    });
    incoming.accounts.forEach((a) => {
      const mine = D().accounts.find((x) => x.id === a.id);
      if (mine) Object.assign(mine, { name: a.name, type: a.type, openingCents: a.openingCents });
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

  $("acctForm").addEventListener("submit", onAcctSubmit);
  $("closeAcctSheet").addEventListener("click", () => $("acctSheet").close());
  $("acctDeleteBtn").addEventListener("click", onAcctDelete);
  $("acctTxBtn").addEventListener("click", () => {
    ui.accountFilter = ui.editingAcctId;
    ui.txTab = "history";
    ui.filter = null;
    $("acctSheet").close();
    location.hash = "#activity";
  });

  $("recForm").addEventListener("submit", onRecSubmit);
  $("closeRecSheet").addEventListener("click", () => $("recSheet").close());
  $("recStart").addEventListener("change", updateRecHint);
  $("recFreq").addEventListener("change", updateRecHint);
  armed($("recDeleteBtn"), () => t("rec.deleteConfirm"), deleteRec);

  ["sheet", "catSheet", "goalSheet", "recSheet", "acctSheet"].forEach((id) => {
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
  start = ALIASES[start] || start;
  if (wantsAdd || !VIEWS.includes(start)) history.replaceState(null, "", `${location.pathname}#${VIEWS.includes(start) ? start : "home"}`);
  catchUpRecurring();
  route();
  showInstallCard();
  setupServiceWorker();
  if (wantsAdd) openEntrySheet(null);
}

init();
