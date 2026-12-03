/* Optional 4-digit PIN lock. Only a salted SHA-256 hash of the PIN is stored, and never in backups.
   It keeps casual eyes out; it does not encrypt the data. */
import { t } from "./i18n.js";

const KEY = "pocketLedger.lock";
const RELOCK_MS = 60 * 1000;

function read() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } }
export const hasPin = () => !!read();

async function digest(pin, salt) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:${pin}`));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export async function setPin(pin) {
  const salt = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
  localStorage.setItem(KEY, JSON.stringify({ salt, hash: await digest(pin, salt) }));
}
export function clearPin() { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } }
async function checkPin(pin) {
  const r = read();
  return !!r && (await digest(pin, r.salt)) === r.hash;
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

/**
 * Full-screen keypad. `onPin(pin)` returns true (done), false (shake, try again) or a string (new title).
 * Resolves when done or cancelled.
 */
function pinPad({ title, sub, cancellable, onPin, footer }) {
  return new Promise((resolve) => {
    const overlay = el("div", "lock");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    const box = el("div", "lock-box");
    const h = el("h2", "lock-title", title);
    const p = el("p", "lock-sub", sub || "");
    const dots = el("div", "lock-dots");
    dots.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 4; i++) dots.append(el("i"));
    const msg = el("p", "lock-msg");
    msg.setAttribute("role", "alert");
    const pad = el("div", "lock-pad");
    let pin = "";
    let busy = false;

    const paint = () => [...dots.children].forEach((d, i) => d.classList.toggle("on", i < pin.length));
    const finish = (v) => { overlay.remove(); document.removeEventListener("keydown", onKey); resolve(v); };

    async function press(k) {
      if (busy) return;
      if (k === "del") { pin = pin.slice(0, -1); paint(); return; }
      if (pin.length >= 4) return;
      pin += k;
      paint();
      if (pin.length < 4) return;
      busy = true;
      const res = await onPin(pin, msg);
      busy = false;
      if (res === true) { finish(true); return; }
      if (typeof res === "string") { h.textContent = res; msg.textContent = ""; }
      else { dots.classList.remove("shake"); void dots.offsetWidth; dots.classList.add("shake"); }
      pin = "";
      paint();
    }

    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].forEach((k) => {
      if (!k) { pad.append(el("span")); return; }
      const b = el("button", k === "del" ? "lock-key del" : "lock-key", k === "del" ? "⌫" : k);
      b.type = "button";
      if (k === "del") b.setAttribute("aria-label", t("lock.delete"));
      b.addEventListener("click", () => press(k));
      pad.append(b);
    });
    const onKey = (e) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") press("del");
      else if (e.key === "Escape" && cancellable) finish(false);
    };
    document.addEventListener("keydown", onKey);

    box.append(h, p, dots, msg, pad);
    if (cancellable) {
      const c = el("button", "lock-link", t("lock.cancel"));
      c.type = "button";
      c.addEventListener("click", () => finish(false));
      box.append(c);
    }
    if (footer) box.append(footer(finish));
    overlay.append(box);
    document.body.append(overlay);
  });
}

/* Ask for a new PIN twice. Resolves true when saved. */
export async function choosePin() {
  let first = null;
  return pinPad({
    title: t("lock.newTitle"), sub: t("lock.newSub"), cancellable: true,
    onPin: async (pin) => {
      if (first == null) { first = pin; return t("lock.confirmTitle"); }
      if (pin !== first) { first = null; return t("lock.mismatch"); }
      await setPin(pin);
      return true;
    },
  });
}

/* Ask for the current PIN (to turn the lock off). */
export function confirmPin() {
  return pinPad({ title: t("lock.currentTitle"), cancellable: true, onPin: (pin) => checkPin(pin) });
}

let unlocking = null;
let failures = 0;

/* Show the lock screen if a PIN is set. `onForgot` wipes the data. */
export function lockNow(onForgot) {
  if (!hasPin() || unlocking) return unlocking || Promise.resolve(true);
  unlocking = pinPad({
    title: t("lock.title"), sub: t("lock.sub"),
    onPin: async (pin, msg) => {
      if (await checkPin(pin)) { failures = 0; return true; }
      failures += 1;
      if (failures >= 5) {
        msg.textContent = t("lock.wait");
        await new Promise((r) => setTimeout(r, 30000));
        failures = 0;
        msg.textContent = "";
      } else {
        msg.textContent = t("lock.wrong");
      }
      return false;
    },
    footer: (finish) => {
      const wrap = el("div", "lock-forgot");
      const link = el("button", "lock-link", t("lock.forgot"));
      link.type = "button";
      link.addEventListener("click", () => {
        wrap.replaceChildren();
        wrap.append(el("p", "lock-sub", t("lock.forgotBody")));
        const wipe = el("button", "danger-btn outline", t("lock.forgotWipe"));
        wipe.type = "button";
        let armed = false;
        wipe.addEventListener("click", () => {
          if (!armed) { armed = true; wipe.classList.add("armed"); wipe.textContent = t("lock.forgotConfirm"); return; }
          clearPin();
          onForgot();
          finish(true);
        });
        wrap.append(wipe);
      });
      wrap.append(link);
      return wrap;
    },
  }).then((v) => { unlocking = null; return v; });
  return unlocking;
}

/* Lock again when the app comes back after a minute or more in the background. */
export function watchBackground(onForgot) {
  let hiddenAt = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") hiddenAt = Date.now();
    else if (hiddenAt && Date.now() - hiddenAt >= RELOCK_MS) lockNow(onForgot);
  });
}
