# Pocket Ledger

A simple expense tracker you install on your phone's home screen. It works offline, and your data stays on your device. There are no accounts and no server.

## Features

Bottom tabs: **Dashboard · Transactions · + · Analytics · Menu**. The Menu lists every section with its icon.

- **Dashboard:** financial overview with the month's spending, budget, cash flow (6 months in vs out), net worth and smart insights
- **Transactions:** income, expenses and transfers between accounts, with search, filters by category or account, and recurring items (rent, subscriptions, salary) added automatically
- **Analytics:** week, month and year reports with tap-to-read charts, stats and category trends
- **Budgets:** a monthly limit, limits per category with progress, and savings goals (including an emergency fund)
- **Accounts:** bank accounts, cash, credit cards, savings, investments and other assets, with net worth
- **Intelligence:** financial health score (0–100), a month-end forecast and recommendations, all worked out on your phone
- Quick add for things you buy often, category suggestions as you type
- Optional PIN lock and backup reminders
- English and Portuguese (Brazil), light and dark themes
- Back up to `.json`, restore, or export a `.csv` spreadsheet; works offline

## Put it online (GitHub Pages, free)

1. Create a GitHub repository (for example `pocket-ledger`) and push these files to it.
2. On GitHub, open the repository's **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, then choose branch `main` and folder `/ (root)`, and click **Save**.
4. After a minute your app is live at `https://<your-username>.github.io/pocket-ledger/`.

## Install it on your phone

- **iPhone:** open the link in **Safari**, tap **Share**, then **Add to Home Screen**.
- **Android:** open the link in **Chrome**, then tap **Install** in the banner, or **⋮ → Install app / Add to Home screen**.

## Your data

Expenses are saved in the browser storage of the phone where you installed the app. They are not sent anywhere. That also means:

- Data on your phone and data on your computer are separate.
- If you delete the app or clear the browser's website data, your expenses are gone. Use **Settings → Back up data** every so often and keep the file somewhere safe (Files, Drive, email).
- To move to a new phone, back up on the old one and use **Settings → Restore from a backup** on the new one.

## Releasing an update

After changing any file, raise `VERSION` in `sw.js` (for example `1.0.0` → `1.0.1`) and push. The next time the app opens, it shows "A new version is ready" with a **Reload** button.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page layout |
| `styles.css` | Look and feel, with light and dark themes |
| `js/app.js` | Screens, forms and wiring |
| `js/store.js` | Data, storage, money and date helpers |
| `js/insights.js` | Highlights about your spending |
| `js/finance.js` | Recurring items, goals and the health score |
| `js/lock.js` | Optional PIN lock |
| `js/charts.js` | Bar charts |
| `js/i18n.js` | English and Portuguese text |
| `sw.js` | Service worker that makes the app work offline |
| `manifest.webmanifest` | App name, icons and home-screen settings |
| `icons/` | Home-screen and browser icons |
