/* Data model, storage, migration, money and date helpers. Everything is kept in localStorage. */
import { t, locale } from "./i18n.js";

export const STORE_KEY = "pocketLedger.v1"; // unchanged so existing installs keep their data
const PREFS_KEY = "pocketLedger.prefs";

/* Colour swatches people can give a category. Values live in styles.css as --c1…--c11. */
export const PALETTE = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10", "c11"];

export const DEFAULT_CATEGORIES = [
  { id: "food", color: "c2" },
  { id: "groceries", color: "c3" },
  { id: "transport", color: "c1" },
  { id: "housing", color: "c7" },
  { id: "bills", color: "c4" },
  { id: "health", color: "c8" },
  { id: "fun", color: "c5" },
  { id: "shopping", color: "c6" },
  { id: "travel", color: "c9" },
  { id: "debt", color: "c10" },
  { id: "other", color: "c11" },
];
export const OTHER = "other";
export const DEBT = "debt";
export const INCOME_SOURCES = ["salary", "freelance", "benefits", "investments", "gift", "other"];
export const FREQUENCIES = ["weekly", "monthly", "yearly"];

export const METHODS = ["card", "cash", "transfer", "other"];
/* Account types. Cards are liabilities: their balance is what you owe. */
export const ACCOUNT_TYPES = ["bank", "cash", "card", "savings", "investment", "asset"];
export const MAIN_ACCOUNT = "main";
const V1_METHODS = { "Card": "card", "Cash": "cash", "Pix / Transfer": "transfer", "Other": "other" };

export const CURRENCIES = ["USD", "BRL", "EUR", "GBP", "CAD", "AUD", "MXN", "ARS", "CLP", "COP", "INR", "JPY", "CHF"];

/* ---------------- ids & dates ---------------- */

export const uid = () =>
  (self.crypto && crypto.randomUUID) ? crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

export const pad = (n) => String(n).padStart(2, "0");
export const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => isoDate(new Date());
export const parseISO = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const addDays = (iso, n) => { const d = parseISO(iso); d.setDate(d.getDate() + n); return isoDate(d); };
export const dayOfMonth = (iso) => Number(iso.slice(8, 10));

export function addMonths(m, n) {
  let [y, mo] = m.split("-").map(Number);
  mo += n;
  while (mo < 1) { mo += 12; y--; }
  while (mo > 12) { mo -= 12; y++; }
  return `${y}-${pad(mo)}`;
}
export const daysIn = (m) => { const [y, mo] = m.split("-").map(Number); return new Date(y, mo, 0).getDate(); };

export function startOfWeek(iso, weekStart) {
  const d = parseISO(iso);
  const diff = (d.getDay() - weekStart + 7) % 7;
  d.setDate(d.getDate() - diff);
  return isoDate(d);
}

export function fmtDate(iso, opts) {
  return parseISO(iso).toLocaleDateString(locale(), opts);
}
export function monthName(m, opts = { month: "long", year: "numeric" }) {
  const [y, mo] = m.split("-").map(Number);
  const s = new Date(y, mo - 1, 1).toLocaleDateString(locale(), opts);
  // capitalise titles ("Novembro de 2026") but keep mid-sentence names as the language writes them
  return opts.year ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}
export function weekdayName(dow, style = "long") {
  // 2023-01-01 was a Sunday
  const s = new Date(2023, 0, 1 + dow).toLocaleDateString(locale(), { weekday: style });
  return s.charAt(0).toUpperCase() + s.slice(1);
}
export function weekRangeLabel(start) {
  const end = addDays(start, 6);
  const sameMonth = start.slice(0, 7) === end.slice(0, 7);
  const a = fmtDate(start, sameMonth ? { day: "numeric" } : { day: "numeric", month: "short" });
  const b = fmtDate(end, { day: "numeric", month: "short" });
  return `${a} – ${b}`;
}

/* ---------------- guesses for a fresh install ---------------- */

function region() { return ((navigator.language || "").split("-")[1] || "").toUpperCase(); }

export function guessCurrency() {
  const map = { US: "USD", BR: "BRL", GB: "GBP", CA: "CAD", AU: "AUD", MX: "MXN", AR: "ARS",
    CL: "CLP", CO: "COP", IN: "INR", JP: "JPY", CH: "CHF" };
  const euro = ["DE", "FR", "ES", "IT", "PT", "NL", "BE", "IE", "AT", "FI", "GR", "LU", "SK",
    "SI", "EE", "LV", "LT", "MT", "CY", "HR"];
  if (map[region()]) return map[region()];
  if (euro.includes(region())) return "EUR";
  return "USD";
}
export const guessLang = () => ((navigator.language || "").toLowerCase().startsWith("pt") ? "pt" : "en");
export const guessWeekStart = () => (["US", "BR", "CA", "MX", "JP", "IL", "IN", "PH", ""].includes(region()) ? 0 : 1);

/* ---------------- model ---------------- */

function emptyData() {
  return {
    version: 4,
    accounts: [{ id: MAIN_ACCOUNT, name: "", type: "bank", openingCents: 0, createdAt: Date.now() }],
    transfers: [],
    expenses: [],
    income: [],
    recurring: [],
    goals: [],
    categories: DEFAULT_CATEGORIES.map((c) => ({ id: c.id, key: c.id, name: "", color: c.color, budgetCents: 0 })),
    settings: {
      currency: guessCurrency(), budgetCents: 0, lastBackupAt: 0, lang: guessLang(), weekStart: guessWeekStart(),
      backupEvery: 30, emergencyMonths: 6,
    },
  };
}

function cleanCategory(c) {
  if (!c || typeof c !== "object" || typeof c.id !== "string" || !c.id) return null;
  const isDefault = DEFAULT_CATEGORIES.some((d) => d.id === c.key);
  return {
    id: c.id.slice(0, 64),
    key: isDefault ? c.key : null,
    name: String(c.name ?? "").trim().slice(0, 30),
    color: PALETTE.includes(c.color) ? c.color : "c11",
    budgetCents: Number(c.budgetCents) > 0 ? Math.round(Number(c.budgetCents)) : 0,
  };
}

const idOr = (v, ids, fallback) => (typeof v === "string" && ids.has(v) ? v : fallback);

function cleanAccount(a) {
  if (!a || typeof a !== "object" || typeof a.id !== "string" || !a.id) return null;
  return {
    id: a.id.slice(0, 64),
    name: String(a.name ?? "").trim().slice(0, 30),
    type: ACCOUNT_TYPES.includes(a.type) ? a.type : "bank",
    openingCents: Number.isFinite(Number(a.openingCents)) ? Math.round(Number(a.openingCents)) : 0,
    createdAt: Number(a.createdAt) || Date.now(),
  };
}

function cleanTransfer(x, acctIds) {
  if (!x || typeof x !== "object" || !isISO(x.date) || !posCents(x.cents)) return null;
  if (!acctIds.has(x.fromId) || !acctIds.has(x.toId) || x.fromId === x.toId) return null;
  return {
    id: typeof x.id === "string" && x.id ? x.id.slice(0, 64) : uid(),
    cents: posCents(x.cents), fromId: x.fromId, toId: x.toId,
    note: String(x.note ?? "").slice(0, 120), date: x.date, createdAt: Number(x.createdAt) || Date.now(),
  };
}

function cleanExpense(x, catIds, acctIds, defAcct) {
  if (!x || typeof x !== "object") return null;
  const cents = Math.round(Number(x.cents));
  const date = typeof x.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x.date) ? x.date : null;
  if (!(cents > 0) || !date) return null;
  // v1 stored the category as its English name ("Food"); v2 stores the category id
  let categoryId = typeof x.categoryId === "string" ? x.categoryId
    : typeof x.category === "string" ? x.category.toLowerCase() : OTHER;
  if (!catIds.has(categoryId)) categoryId = OTHER;
  return {
    id: typeof x.id === "string" && x.id ? x.id.slice(0, 64) : uid(),
    cents,
    categoryId,
    note: String(x.note ?? "").slice(0, 120),
    date,
    method: METHODS.includes(x.method) ? x.method : (V1_METHODS[x.method] || "other"),
    createdAt: Number(x.createdAt) || Date.now(),
    recurringId: typeof x.recurringId === "string" ? x.recurringId.slice(0, 64) : null,
    accountId: idOr(x.accountId, acctIds, defAcct),
  };
}

const isISO = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const posCents = (v) => (Number(v) > 0 ? Math.round(Number(v)) : 0);

function cleanIncome(x, acctIds, defAcct) {
  if (!x || typeof x !== "object" || !isISO(x.date) || !posCents(x.cents)) return null;
  return {
    id: typeof x.id === "string" && x.id ? x.id.slice(0, 64) : uid(),
    cents: posCents(x.cents),
    source: INCOME_SOURCES.includes(x.source) ? x.source : "other",
    note: String(x.note ?? "").slice(0, 120),
    date: x.date,
    createdAt: Number(x.createdAt) || Date.now(),
    recurringId: typeof x.recurringId === "string" ? x.recurringId.slice(0, 64) : null,
    accountId: idOr(x.accountId, acctIds, defAcct),
  };
}

function cleanRecurring(r, catIds, acctIds, defAcct) {
  if (!r || typeof r !== "object" || !isISO(r.startDate) || !posCents(r.cents)) return null;
  const type = r.type === "income" ? "income" : "expense";
  return {
    id: typeof r.id === "string" && r.id ? r.id.slice(0, 64) : uid(),
    type,
    cents: posCents(r.cents),
    categoryId: type === "expense" ? (catIds.has(r.categoryId) ? r.categoryId : OTHER) : null,
    source: type === "income" ? (INCOME_SOURCES.includes(r.source) ? r.source : "other") : null,
    note: String(r.note ?? "").slice(0, 120),
    method: METHODS.includes(r.method) ? r.method : "other",
    freq: FREQUENCIES.includes(r.freq) ? r.freq : "monthly",
    startDate: r.startDate,
    lastRun: isISO(r.lastRun) ? r.lastRun : "",
    accountId: idOr(r.accountId, acctIds, defAcct),
  };
}

function cleanGoal(g) {
  if (!g || typeof g !== "object") return null;
  const name = String(g.name ?? "").trim().slice(0, 40);
  if (!name || !posCents(g.targetCents)) return null;
  return {
    id: typeof g.id === "string" && g.id ? g.id.slice(0, 64) : uid(),
    name,
    targetCents: posCents(g.targetCents),
    deadline: isISO(g.deadline) ? g.deadline : "",
    color: PALETTE.includes(g.color) ? g.color : "c3",
    emergency: !!g.emergency,
    contributions: Array.isArray(g.contributions) ? g.contributions
      .filter((c) => c && isISO(c.date) && Number.isFinite(Number(c.cents)) && Number(c.cents) !== 0)
      .map((c) => ({ id: typeof c.id === "string" ? c.id.slice(0, 64) : uid(), date: c.date, cents: Math.round(Number(c.cents)) })) : [],
    createdAt: Number(g.createdAt) || Date.now(),
  };
}

export function normalize(d) {
  const out = emptyData();
  if (d && Array.isArray(d.categories) && d.categories.length) {
    const seen = new Set();
    out.categories = d.categories.map(cleanCategory).filter((c) => c && !seen.has(c.id) && seen.add(c.id));
  }
  // version 3 adds a "Debt payments" category for the health score
  if ((!d || !(d.version >= 3)) && !out.categories.some((c) => c.id === DEBT)) {
    const idx = out.categories.findIndex((c) => c.id === OTHER);
    out.categories.splice(idx === -1 ? out.categories.length : idx, 0, { id: DEBT, key: DEBT, name: "", color: "c10", budgetCents: 0 });
  }
  if (!out.categories.some((c) => c.id === OTHER)) {
    out.categories.push({ id: OTHER, key: OTHER, name: "", color: "c11", budgetCents: 0 });
  }
  const catIds = new Set(out.categories.map((c) => c.id));
  // version 4 adds accounts; older data goes into one "Main account"
  if (d && Array.isArray(d.accounts) && d.accounts.length) {
    const seen = new Set();
    const list = d.accounts.map(cleanAccount).filter((a) => a && !seen.has(a.id) && seen.add(a.id));
    if (list.length) out.accounts = list;
  }
  const acctIds = new Set(out.accounts.map((a) => a.id));
  const defAcct = out.accounts[0].id;
  if (d && Array.isArray(d.transfers)) out.transfers = d.transfers.map((x) => cleanTransfer(x, acctIds)).filter(Boolean);
  if (d && Array.isArray(d.expenses)) out.expenses = d.expenses.map((x) => cleanExpense(x, catIds, acctIds, defAcct)).filter(Boolean);
  if (d && Array.isArray(d.income)) out.income = d.income.map((x) => cleanIncome(x, acctIds, defAcct)).filter(Boolean);
  if (d && Array.isArray(d.recurring)) out.recurring = d.recurring.map((r) => cleanRecurring(r, catIds, acctIds, defAcct)).filter(Boolean);
  if (d && Array.isArray(d.goals)) out.goals = d.goals.map(cleanGoal).filter(Boolean);
  const s = (d && d.settings) || {};
  if (CURRENCIES.includes(s.currency)) out.settings.currency = s.currency;
  if (Number(s.budgetCents) > 0) out.settings.budgetCents = Math.round(Number(s.budgetCents));
  if (Number(s.lastBackupAt) > 0) out.settings.lastBackupAt = Number(s.lastBackupAt);
  if (s.lang === "en" || s.lang === "pt") out.settings.lang = s.lang;
  if (s.weekStart === 0 || s.weekStart === 1) out.settings.weekStart = s.weekStart;
  if ([0, 7, 14, 30].includes(s.backupEvery)) out.settings.backupEvery = s.backupEvery;
  if ([3, 6, 12].includes(s.emergencyMonths)) out.settings.emergencyMonths = s.emergencyMonths;
  return out;
}

export const store = { data: null };

export function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) { store.data = normalize(JSON.parse(raw)); return store.data; }
  } catch (e) { /* fall through */ }
  store.data = emptyData();
  return store.data;
}

/* Returns false when the browser refused to save (storage full or blocked). */
export function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store.data));
    return true;
  } catch (e) {
    return false;
  }
}

export function resetData() { store.data = emptyData(); }

export function loadPrefs() {
  try { return JSON.parse(localStorage.getItem(PREFS_KEY)) || {}; } catch (e) { return {}; }
}
export function savePrefs(p) {
  try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch (e) { /* not critical */ }
}

/* ---------------- categories ---------------- */

export const categories = () => store.data.categories;
export const category = (id) => store.data.categories.find((c) => c.id === id) || store.data.categories.find((c) => c.id === OTHER);
export const catName = (c) => (c ? (c.name || (c.key ? t(`cat.${c.key}`) : t("cat.other"))) : t("cat.other"));
export const catColor = (c) => `var(--${c ? c.color : "c11"})`;
export const catNameById = (id) => catName(category(id));
export const catColorById = (id) => catColor(category(id));

export function nextFreeColor() {
  const used = new Set(store.data.categories.map((c) => c.color));
  return PALETTE.find((p) => !used.has(p) && p !== "c11") || PALETTE[store.data.categories.length % 10];
}

/* ---------------- queries ---------------- */

export const sum = (xs) => xs.reduce((s, x) => s + x.cents, 0);
export const inMonth = (m) => store.data.expenses.filter((x) => x.date.slice(0, 7) === m);
export const inRange = (from, to) => store.data.expenses.filter((x) => x.date >= from && x.date <= to);
export const incomeInMonth = (m) => store.data.income.filter((x) => x.date.slice(0, 7) === m);
export const incomeInRange = (from, to) => store.data.income.filter((x) => x.date >= from && x.date <= to);
export const transfersInMonth = (m) => store.data.transfers.filter((x) => x.date.slice(0, 7) === m);

/* ---------------- accounts ---------------- */

export const account = (id) => store.data.accounts.find((a) => a.id === id) || store.data.accounts[0];
export const acctName = (a) => (a ? (a.name || (a.id === MAIN_ACCOUNT ? t("acct.main") : t(`acct.type.${a.type}`))) : "");
export const acctNameById = (id) => acctName(account(id));
export const isLiability = (a) => a.type === "card";

/* Money moving through an account up to a date (inclusive): income in, expenses out, transfers both ways. */
export function accountFlow(id, upTo = "9999-12-31") {
  const d = store.data;
  let v = 0;
  d.income.forEach((x) => { if (x.accountId === id && x.date <= upTo) v += x.cents; });
  d.expenses.forEach((x) => { if (x.accountId === id && x.date <= upTo) v -= x.cents; });
  d.transfers.forEach((x) => {
    if (x.date > upTo) return;
    if (x.toId === id) v += x.cents;
    if (x.fromId === id) v -= x.cents;
  });
  return v;
}
/* Balance = starting balance + flow. For a card a negative balance is money owed. */
export const accountBalance = (a, upTo) => a.openingCents + accountFlow(a.id, upTo);
export const netWorth = (upTo) => store.data.accounts.reduce((s, a) => s + accountBalance(a, upTo), 0);

export const goalSaved = (g) => g.contributions.reduce((s, c) => s + c.cents, 0);

export function byCategory(items) {
  const map = new Map();
  items.forEach((x) => map.set(x.categoryId, (map.get(x.categoryId) || 0) + x.cents));
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}

/* ---------------- money ---------------- */

const fmtCache = new Map();
function nf(kind) {
  const key = `${locale()}|${store.data.settings.currency}|${kind}`;
  if (!fmtCache.has(key)) {
    const opts = { style: "currency", currency: store.data.settings.currency };
    if (kind === "compact") Object.assign(opts, { notation: "compact", maximumFractionDigits: 1 });
    if (kind === "whole") Object.assign(opts, { maximumFractionDigits: 0, minimumFractionDigits: 0 });
    try { fmtCache.set(key, new Intl.NumberFormat(locale(), opts)); }
    catch (e) { fmtCache.set(key, { format: (v) => `${store.data.settings.currency} ${v.toFixed(2)}`, formatToParts: () => [] }); }
  }
  return fmtCache.get(key);
}
export const money = (cents) => nf("full").format(cents / 100);
export const moneyWhole = (cents) => nf("whole").format(Math.round(cents / 100));
export const moneyCompact = (cents) => nf("compact").format(cents / 100);
export function currencySymbol() {
  const part = nf("full").formatToParts(0).find((p) => p.type === "currency");
  return part ? part.value : store.data.settings.currency;
}

/* Accepts "12.50", "12,50", "1,234.56", "1.234,56", "R$ 30". Returns cents or NaN. */
export function parseAmount(input) {
  const s = String(input || "").trim().replace(/[^\d.,]/g, "");
  if (!s || !/\d/.test(s)) return NaN;
  const dec = Math.max(s.lastIndexOf("."), s.lastIndexOf(","));
  if (dec === -1) return Math.round(parseFloat(s) * 100);
  const decimals = s.length - dec - 1;
  const oneKind = !(s.includes(".") && s.includes(","));
  if (oneKind && decimals === 3 && /^\d{1,3}([.,]\d{3})+$/.test(s)) {
    return Math.round(parseInt(s.replace(/[.,]/g, ""), 10) * 100);
  }
  const whole = s.slice(0, dec).replace(/[.,]/g, "") || "0";
  const frac = s.slice(dec + 1).replace(/[.,]/g, "");
  return Math.round(parseFloat(`${whole}.${frac || "0"}`) * 100);
}

/* Show an amount in an input box the way the person's language writes it. */
export function amountForInput(cents) {
  const v = (cents / 100).toFixed(2);
  return locale().startsWith("pt") ? v.replace(".", ",") : v;
}
