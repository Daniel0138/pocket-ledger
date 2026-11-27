"use strict";

/* Pocket Ledger: an offline expense tracker. All data lives in this browser's localStorage. */

const APP_VERSION = "1.0.0";
const STORE_KEY = "pocketLedger.v1";
const PREFS_KEY = "pocketLedger.prefs";

const CATS = [
  ["Food", "--c2"], ["Groceries", "--c3"], ["Transport", "--c1"], ["Housing", "--c7"],
  ["Bills", "--c6"], ["Health", "--c8"], ["Fun", "--c4"], ["Shopping", "--c5"],
  ["Travel", "--c9"], ["Other", "--c10"],
];
const METHODS = ["Card", "Cash", "Pix / Transfer", "Other"];
const CURRENCIES = ["USD", "BRL", "EUR", "GBP", "CAD", "AUD", "MXN", "ARS", "CLP", "COP", "INR", "JPY", "CHF"];

const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");
const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => isoDate(new Date());
const uid = () =>
  (self.crypto && crypto.randomUUID) ? crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const catColor = (c) => `var(${(CATS.find((x) => x[0] === c) || CATS[CATS.length - 1])[1]})`;
const sum = (xs) => xs.reduce((s, x) => s + x.cents, 0);

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

/* ---------------- storage ---------------- */

function guessCurrency() {
  const region = ((navigator.language || "").split("-")[1] || "").toUpperCase();
  const map = { US: "USD", BR: "BRL", GB: "GBP", CA: "CAD", AU: "AUD", MX: "MXN", AR: "ARS",
    CL: "CLP", CO: "COP", IN: "INR", JP: "JPY", CH: "CHF" };
  const euro = ["DE", "FR", "ES", "IT", "PT", "NL", "BE", "IE", "AT", "FI", "GR", "LU", "SK",
    "SI", "EE", "LV", "LT", "MT", "CY", "HR"];
  if (map[region]) return map[region];
  if (euro.includes(region)) return "EUR";
  return "USD";
}

function emptyData() {
  return { version: 1, expenses: [], settings: { currency: guessCurrency(), budgetCents: 0, lastBackupAt: 0 } };
}

function cleanExpense(x) {
  if (!x || typeof x !== "object") return null;
  const cents = Math.round(Number(x.cents));
  const date = typeof x.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x.date) ? x.date : null;
  if (!(cents > 0) || !date) return null;
  return {
    id: typeof x.id === "string" && x.id ? x.id.slice(0, 64) : uid(),
    cents,
    category: CATS.some((c) => c[0] === x.category) ? x.category : "Other",
    note: String(x.note ?? "").slice(0, 120),
    date,
    method: METHODS.includes(x.method) ? x.method : "Other",
    createdAt: Number(x.createdAt) || Date.now(),
  };
}

function normalize(d) {
  const out = emptyData();
  if (d && Array.isArray(d.expenses)) out.expenses = d.expenses.map(cleanExpense).filter(Boolean);
  const s = (d && d.settings) || {};
  if (CURRENCIES.includes(s.currency)) out.settings.currency = s.currency;
  if (Number(s.budgetCents) > 0) out.settings.budgetCents = Math.round(Number(s.budgetCents));
  if (Number(s.lastBackupAt) > 0) out.settings.lastBackupAt = Number(s.lastBackupAt);
  return out;
}

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return normalize(JSON.parse(raw));
  } catch (e) { /* fall through to empty */ }
  return emptyData();
}

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    toast("Couldn't save. Your phone may be low on storage.");
    return false;
  }
}

function loadPrefs() {
  try { return JSON.parse(localStorage.getItem(PREFS_KEY)) || {}; } catch (e) { return {}; }
}
function savePrefs() {
  try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) { /* not critical */ }
}

let data = load();
const prefs = loadPrefs();
const ui = { month: today().slice(0, 7), search: "", editingId: null, category: prefs.lastCategory || "Food" };

/* ---------------- money ---------------- */

const fmtCache = {};
function formatter() {
  const c = data.settings.currency;
  if (!fmtCache[c]) {
    try { fmtCache[c] = new Intl.NumberFormat(undefined, { style: "currency", currency: c }); }
    catch (e) { fmtCache[c] = { format: (v) => `${c} ${v.toFixed(2)}`, formatToParts: () => [] }; }
  }
  return fmtCache[c];
}
const money = (cents) => formatter().format(cents / 100);
function currencySymbol() {
  const part = formatter().formatToParts(0).find((p) => p.type === "currency");
  return part ? part.value : data.settings.currency;
}

/* Accepts "12.50", "12,50", "1,234.56", "1.234,56", "R$ 30". Returns cents or NaN. */
function parseAmount(input) {
  const s = String(input || "").trim().replace(/[^\d.,]/g, "");
  if (!s || !/\d/.test(s)) return NaN;
  const dec = Math.max(s.lastIndexOf("."), s.lastIndexOf(","));
  if (dec === -1) return Math.round(parseFloat(s) * 100);
  const decimals = s.length - dec - 1;
  const onlyOneKind = !(s.includes(".") && s.includes(","));
  // "1,000" / "1.000.000": a single separator kind in thousands groups means a whole number
  if (onlyOneKind && decimals === 3 && /^\d{1,3}([.,]\d{3})+$/.test(s)) {
    return Math.round(parseInt(s.replace(/[.,]/g, ""), 10) * 100);
  }
  const whole = s.slice(0, dec).replace(/[.,]/g, "") || "0";
  const frac = s.slice(dec + 1).replace(/[.,]/g, "");
  return Math.round(parseFloat(`${whole}.${frac || "0"}`) * 100);
}

/* ---------------- months ---------------- */

function addMonths(m, n) {
  let [y, mo] = m.split("-").map(Number);
  mo += n;
  while (mo < 1) { mo += 12; y--; }
  while (mo > 12) { mo -= 12; y++; }
  return `${y}-${pad(mo)}`;
}
function monthName(m, opts = { month: "long", year: "numeric" }) {
  const [y, mo] = m.split("-").map(Number);
  return new Date(y, mo - 1, 1).toLocaleDateString(undefined, opts);
}
const daysIn = (m) => { const [y, mo] = m.split("-").map(Number); return new Date(y, mo, 0).getDate(); };
const monthItems = (m) => data.expenses.filter((x) => x.date.slice(0, 7) === m);

/* ---------------- rendering ---------------- */

function compareText(now, before, label) {
  const pct = Math.round(((now - before) / before) * 100);
  if (pct === 0) return `about the same as ${label}`;
  return `${Math.abs(pct)}% ${pct > 0 ? "more" : "less"} than ${label}`;
}

function render() {
  const m = ui.month;
  const cur = today().slice(0, 7);
  const isCurrent = m === cur;
  const dayNow = Number(today().slice(8, 10));
  const items = monthItems(m);
  const total = sum(items);

  $("monthBtn").textContent = monthName(m);
  $("monthBtn").setAttribute("aria-label", isCurrent ? `${monthName(m)}` : `${monthName(m)}. Tap to go to this month`);
  $("spentLabel").textContent = `Spent in ${monthName(m, { month: "long" })}`;
  $("total").textContent = money(total);

  // count + comparison with the previous month
  const parts = [items.length ? `${items.length} expense${items.length === 1 ? "" : "s"}` : "Nothing recorded yet"];
  const prevM = addMonths(m, -1);
  const prevName = monthName(prevM, { month: "long" });
  if (total > 0) {
    if (isCurrent) {
      const prevSoFar = sum(monthItems(prevM).filter((x) => Number(x.date.slice(8, 10)) <= dayNow));
      if (prevSoFar > 0) parts.push(compareText(total, prevSoFar, `at this point in ${prevName}`));
    } else {
      const prevTotal = sum(monthItems(prevM));
      if (prevTotal > 0) parts.push(compareText(total, prevTotal, prevName));
    }
  }
  $("countLine").textContent = parts.join(" · ");

  // budget
  const budget = data.settings.budgetCents;
  const bar = $("budgetBar");
  const allowance = $("allowance");
  allowance.hidden = true;
  if (budget > 0) {
    const left = budget - total;
    const pct = Math.min(100, (total / budget) * 100);
    $("budgetText").textContent = left >= 0
      ? `${money(left)} left of ${money(budget)}`
      : `${money(-left)} over your ${money(budget)} budget`;
    bar.hidden = false;
    bar.className = "budgetbar" + (left < 0 ? " over" : pct >= 80 ? " warn" : "");
    bar.firstElementChild.style.width = `${pct}%`;
    $("budgetLink").textContent = "Change";
    if (isCurrent && left > 0) {
      const daysLeft = daysIn(m) - dayNow + 1;
      allowance.textContent = `You can spend about ${money(Math.floor(left / daysLeft))} a day for the rest of the month.`;
      allowance.hidden = false;
    }
  } else {
    $("budgetText").textContent = "No monthly budget";
    bar.hidden = true;
    $("budgetLink").textContent = "Set budget";
  }

  // daily bars
  const days = daysIn(m);
  const perDay = new Array(days).fill(0);
  items.forEach((x) => { perDay[Number(x.date.slice(8, 10)) - 1] += x.cents; });
  const max = Math.max(...perDay, 1);
  const spark = $("spark");
  spark.replaceChildren();
  perDay.forEach((v, i) => {
    const future = isCurrent && i + 1 > dayNow;
    const b = el("i", v ? "" : future ? "future" : "zero");
    if (isCurrent && i + 1 === dayNow) b.classList.add("today");
    b.style.height = v ? `${Math.max(8, (v / max) * 100)}%` : "6%";
    spark.append(b);
  });
  $("lastDay").textContent = String(days);

  renderCategories(items, total);
  renderLedger(items);
}

function renderCategories(items, total) {
  const byCat = {};
  items.forEach((x) => { byCat[x.category] = (byCat[x.category] || 0) + x.cents; });
  const sorted = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const stack = $("stack");
  const cats = $("cats");
  stack.replaceChildren();
  cats.replaceChildren();
  stack.hidden = !sorted.length;
  if (!sorted.length) {
    cats.append(el("p", "empty", "Your spending by category shows up here."));
    return;
  }
  sorted.forEach(([c, v]) => {
    const seg = el("i");
    seg.style.width = `${(v / total) * 100}%`;
    seg.style.background = catColor(c);
    stack.append(seg);

    const row = el("button", "cat");
    row.type = "button";
    row.setAttribute("aria-label", `Show ${c} expenses`);
    const d = el("span", "dot");
    d.style.background = catColor(c);
    row.append(d, el("span", "", c), el("span", "num", money(v)), el("span", "pct num", `${Math.round((v / total) * 100)}%`));
    row.onclick = () => {
      ui.search = c.toLowerCase();
      $("search").value = c;
      renderLedger(monthItems(ui.month));
      $("ledH").scrollIntoView({ behavior: "smooth", block: "start" });
    };
    cats.append(row);
  });
}

function renderLedger(items) {
  const box = $("ledger");
  box.replaceChildren();
  const q = ui.search;
  const list = items
    .filter((x) => !q || x.note.toLowerCase().includes(q) || x.category.toLowerCase().includes(q) || x.method.toLowerCase().includes(q))
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);

  if (!list.length) {
    let msg;
    if (q) msg = `No expenses in ${monthName(ui.month, { month: "long" })} match “${$("search").value.trim()}”.`;
    else if (!data.expenses.length) msg = "No expenses yet. Tap “Add expense” to record your first one.";
    else msg = `Nothing recorded in ${monthName(ui.month, { month: "long" })}.`;
    box.append(el("p", "empty", msg));
    return;
  }

  const groups = new Map();
  list.forEach((x) => { if (!groups.has(x.date)) groups.set(x.date, []); groups.get(x.date).push(x); });
  groups.forEach((xs, date) => {
    const g = el("div", "day");
    const [y, mo, d] = date.split("-").map(Number);
    const head = el("div", "dayhead");
    const label = date === today() ? "Today"
      : new Date(y, mo - 1, d).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
    head.append(el("span", "", label), el("span", "num", money(sum(xs))));
    g.append(head);

    xs.forEach((x) => {
      const row = el("button", "item");
      row.type = "button";
      const dot = el("span", "dot");
      dot.style.background = catColor(x.category);
      const what = el("span", "what");
      what.append(el("b", "", x.note || x.category), el("small", "", `${x.category} · ${x.method}`));
      row.append(dot, what, el("span", "amt num", money(x.cents)));
      row.setAttribute("aria-label", `${x.note || x.category}, ${money(x.cents)}. Edit`);
      row.onclick = () => openSheet(x);
      g.append(row);
    });
    box.append(g);
  });
}

/* ---------------- toast ---------------- */

let toastTimer;
function toast(message, actionLabel, action) {
  const t = $("toast");
  $("toastText").textContent = message;
  const btn = $("toastAction");
  btn.hidden = !actionLabel;
  if (actionLabel) {
    btn.textContent = actionLabel;
    btn.onclick = () => { t.hidden = true; action(); };
  }
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, actionLabel ? 6000 : 3000);
}

/* ---------------- add / edit sheet ---------------- */

function renderChips() {
  const box = $("catChips");
  box.replaceChildren();
  CATS.forEach(([name]) => {
    const b = el("button", "chip");
    b.type = "button";
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", String(name === ui.category));
    const d = el("span", "dot");
    d.style.background = catColor(name);
    b.append(d, document.createTextNode(name));
    b.onclick = () => { ui.category = name; renderChips(); };
    box.append(b);
  });
}

function defaultDate() {
  const cur = today().slice(0, 7);
  return ui.month === cur ? today() : `${ui.month}-01`;
}

function openSheet(exp) {
  ui.editingId = exp ? exp.id : null;
  $("sheetTitle").textContent = exp ? "Edit expense" : "Add expense";
  $("saveBtn").textContent = exp ? "Save changes" : "Add expense";
  $("deleteBtn").hidden = !exp;
  $("amount").value = exp ? (exp.cents / 100).toFixed(2) : "";
  ui.category = exp ? exp.category : (prefs.lastCategory || "Food");
  $("note").value = exp ? exp.note : "";
  $("date").value = exp ? exp.date : defaultDate();
  $("method").value = exp ? exp.method : (prefs.lastMethod || "Card");
  $("formMsg").textContent = "";
  $("curSym").textContent = currencySymbol();
  renderChips();
  $("sheet").showModal();
  if (!exp) $("amount").focus();
}

function onSubmit(e) {
  e.preventDefault();
  const msg = $("formMsg");
  const cents = parseAmount($("amount").value);
  if (!(cents > 0)) {
    msg.textContent = "Enter an amount above zero, like 12.50.";
    $("amount").focus();
    return;
  }
  if (cents >= 1e12) {
    msg.textContent = "That amount is too large. Check for extra digits.";
    $("amount").focus();
    return;
  }
  const date = $("date").value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    msg.textContent = "Pick a date for this expense.";
    $("date").focus();
    return;
  }
  const rec = { cents, category: ui.category, note: $("note").value.trim().slice(0, 120), date, method: $("method").value };
  const editing = ui.editingId;
  if (editing) {
    const x = data.expenses.find((ex) => ex.id === editing);
    if (x) Object.assign(x, rec);
  } else {
    data.expenses.push({ id: uid(), createdAt: Date.now(), ...rec });
  }
  prefs.lastCategory = rec.category;
  prefs.lastMethod = rec.method;
  savePrefs();
  if (!save()) return;
  $("sheet").close();
  ui.month = date.slice(0, 7);
  render();
  toast(editing ? "Changes saved" : `Added ${money(cents)} · ${rec.category}`);
}

function deleteEditing() {
  const idx = data.expenses.findIndex((x) => x.id === ui.editingId);
  if (idx === -1) return;
  const [removed] = data.expenses.splice(idx, 1);
  save();
  $("sheet").close();
  render();
  toast(`Deleted ${removed.note || removed.category}`, "Undo", () => {
    data.expenses.push(removed);
    save();
    render();
  });
}

/* ---------------- settings, backup, export ---------------- */

function fillSettings() {
  $("currency").value = data.settings.currency;
  $("budget").value = data.settings.budgetCents ? (data.settings.budgetCents / 100).toString() : "";
  const n = data.expenses.length;
  const last = data.settings.lastBackupAt;
  $("backupInfo").textContent = `${n} expense${n === 1 ? "" : "s"} saved on this device. Last backup: ${
    last ? new Date(last).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "never"}.`;
  disarmWipe();
  const info = $("storageInfo");
  info.textContent = `Pocket Ledger ${APP_VERSION}`;
  if (navigator.storage && navigator.storage.persisted) {
    navigator.storage.persisted().then((p) => {
      info.textContent = `Pocket Ledger ${APP_VERSION} · ${p
        ? "Storage is protected from automatic clearing."
        : "Your browser may clear storage if the device runs low on space. Installing the app and keeping a backup protects you."}`;
    }).catch(() => {});
  }
}

function saveBudget() {
  const raw = $("budget").value.trim();
  const cents = raw ? parseAmount(raw) : 0;
  data.settings.budgetCents = cents > 0 ? cents : 0;
  if (!(cents > 0)) $("budget").value = "";
  save();
  render();
}

/* Phones get the share sheet (Save to Files, email, Drive…); desktops get a normal download. */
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
  const a = el("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return true;
}

async function backup() {
  const payload = { app: "pocket-ledger", version: 1, exportedAt: new Date().toISOString(), ...data };
  const ok = await deliverFile(`pocket-ledger-backup-${today()}.json`, "application/json", JSON.stringify(payload, null, 1));
  if (ok) {
    data.settings.lastBackupAt = Date.now();
    save();
    fillSettings();
    toast("Backup created");
  }
}

function csvCell(v) {
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // keep spreadsheets from treating notes as formulas
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

async function exportCsv() {
  if (!data.expenses.length) { toast("There are no expenses to export yet."); return; }
  const rows = [["Date", "Category", "Note", "Paid with", "Amount", "Currency"]];
  [...data.expenses]
    .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt)
    .forEach((x) => rows.push([x.date, x.category, x.note, x.method, (x.cents / 100).toFixed(2), data.settings.currency]));
  const csv = "﻿" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
  const ok = await deliverFile(`pocket-ledger-${today()}.csv`, "text/csv", csv);
  if (ok) toast("Spreadsheet exported");
}

async function restore(file) {
  if (!file) return;
  let parsed;
  try {
    parsed = JSON.parse(await file.text());
  } catch (e) {
    toast("That file isn't a Pocket Ledger backup.");
    return;
  }
  if (!parsed || !Array.isArray(parsed.expenses)) {
    toast("That file isn't a Pocket Ledger backup.");
    return;
  }
  const incoming = normalize(parsed);
  const wasEmpty = data.expenses.length === 0;
  const have = new Set(data.expenses.map((x) => x.id));
  const added = incoming.expenses.filter((x) => !have.has(x.id));
  data.expenses.push(...added);
  if (wasEmpty) {
    data.settings.currency = incoming.settings.currency;
    data.settings.budgetCents = incoming.settings.budgetCents;
  }
  save();
  render();
  fillSettings();
  toast(added.length
    ? `Restored ${added.length} expense${added.length === 1 ? "" : "s"}`
    : "Everything in that backup is already here.");
}

let wipeTimer;
function disarmWipe() {
  clearTimeout(wipeTimer);
  const b = $("wipeBtn");
  b.classList.remove("armed");
  b.textContent = "Delete all data";
}
function onWipe() {
  const b = $("wipeBtn");
  if (!b.classList.contains("armed")) {
    b.classList.add("armed");
    const n = data.expenses.length;
    b.textContent = `Tap again to delete ${n} expense${n === 1 ? "" : "s"} for good`;
    wipeTimer = setTimeout(disarmWipe, 5000);
    return;
  }
  disarmWipe();
  data = emptyData();
  save();
  render();
  $("settings").close();
  toast("All data deleted");
}

/* ---------------- install prompt ---------------- */

const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let installEvent = null;

function showInstallCard() {
  if (isStandalone() || prefs.installDismissed) return;
  const card = $("installCard");
  if (installEvent) {
    $("installText").textContent = "Install Pocket Ledger to open it from your home screen and use it offline.";
    $("installBtn").hidden = false;
  } else if (isIOS) {
    $("installText").textContent = "Install on your iPhone: tap the Share button in Safari, then “Add to Home Screen”.";
    $("installBtn").hidden = true;
  } else {
    return;
  }
  card.hidden = false;
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installEvent = e;
  showInstallCard();
});
window.addEventListener("appinstalled", () => { $("installCard").hidden = true; installEvent = null; });

/* ---------------- service worker (offline + updates) ---------------- */

function setupServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  let userAskedReload = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (userAskedReload) location.reload();
  });
  navigator.serviceWorker.register("sw.js").then((reg) => {
    const offer = (worker) => {
      $("updateBar").hidden = false;
      $("updateBtn").onclick = () => { userAskedReload = true; worker.postMessage("SKIP_WAITING"); };
    };
    if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
    reg.addEventListener("updatefound", () => {
      const w = reg.installing;
      if (!w) return;
      w.addEventListener("statechange", () => {
        if (w.state === "installed" && navigator.serviceWorker.controller) offer(w);
      });
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") reg.update().catch(() => {});
    });
  }).catch(() => { /* offline support unavailable; the app still works online */ });
}

/* ---------------- wiring ---------------- */

function init() {
  CURRENCIES.forEach((c) => $("currency").append(new Option(c, c)));
  METHODS.forEach((m) => $("method").append(new Option(m, m)));

  $("prevM").onclick = () => { ui.month = addMonths(ui.month, -1); render(); };
  $("nextM").onclick = () => { ui.month = addMonths(ui.month, 1); render(); };
  $("monthBtn").onclick = () => { ui.month = today().slice(0, 7); render(); };
  $("search").addEventListener("input", (e) => { ui.search = e.target.value.trim().toLowerCase(); renderLedger(monthItems(ui.month)); });

  $("fab").onclick = () => openSheet(null);
  $("form").addEventListener("submit", onSubmit);
  $("closeSheet").onclick = () => $("sheet").close();
  $("deleteBtn").onclick = deleteEditing;

  const openSettings = () => { fillSettings(); $("settings").showModal(); };
  $("openSettings").onclick = openSettings;
  $("budgetLink").onclick = () => { openSettings(); $("budget").focus(); };
  $("closeSettings").onclick = () => $("settings").close();
  $("currency").onchange = (e) => { data.settings.currency = e.target.value; save(); render(); };
  $("budget").addEventListener("change", saveBudget);
  $("backupBtn").onclick = backup;
  $("csvBtn").onclick = exportCsv;
  $("restoreBtn").onclick = () => $("restoreInput").click();
  $("restoreInput").onchange = (e) => { restore(e.target.files[0]); e.target.value = ""; };
  $("wipeBtn").onclick = onWipe;
  $("settings").addEventListener("close", () => { saveBudget(); disarmWipe(); });

  // tap outside a sheet to close it
  ["sheet", "settings"].forEach((id) => {
    $(id).addEventListener("click", (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });
  });

  $("installBtn").onclick = async () => {
    if (!installEvent) return;
    installEvent.prompt();
    try { await installEvent.userChoice; } catch (e) { /* ignore */ }
    installEvent = null;
    $("installCard").hidden = true;
  };
  $("installDismiss").onclick = () => { prefs.installDismissed = true; savePrefs(); $("installCard").hidden = true; };

  // keep two open tabs in step
  window.addEventListener("storage", (e) => { if (e.key === STORE_KEY) { data = load(); render(); } });

  // ask the browser not to evict our data
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  render();
  showInstallCard();
  setupServiceWorker();

  // home-screen shortcut: ./?add=1
  if (new URLSearchParams(location.search).get("add") === "1") {
    history.replaceState(null, "", location.pathname);
    openSheet(null);
  }
}

init();
