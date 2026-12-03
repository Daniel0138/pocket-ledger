# Pocket Ledger

A simple expense tracker you install on your phone's home screen. It works offline, and your data stays on your device. There are no accounts and no server.

## Features

- **Bottom tabs:** Home, Transactions, Analytics and Plan, with a big **+** button to add an expense or income. Settings is behind the gear icon
- **Income & balance:** record salary and other income; Home shows what came in and what's left
- **Financial health score (0–100):** five factors worth 20 points each, from the last 90 days: savings rate, debt-to-income (from the *Debt payments* category), budget adherence, emergency fund coverage and spending consistency, each with a tip
- **Savings goals:** target, optional date, monthly amount needed, add or take out money; mark one as your emergency fund
- **Recurring items:** rent, subscriptions or salary added automatically every week, month or year
- **Quick add:** one-tap chips for things you buy often, and the category is suggested as you type
- **Safety:** optional 4-digit PIN lock and a reminder to back up
- **Home:** the month's total, a comparison with last month, budget progress, highlights, spending by category and recent expenses
- **Highlights:** your projected total for the month, your biggest expense, top category, biggest change from last month, most frequent purchase, busiest day of the week, no-spend days and category budget warnings
- **Analytics:** week, month and year views with tap-to-read bar charts, an 8-week trend, stats and category trends over the year
- **Custom categories:** add, rename, recolor or delete categories, and give each its own monthly budget
- **English and Portuguese (Brazil):** switch in Settings
- Search and filter expenses, edit or delete with Undo
- Back up to `.json`, restore, or export a `.csv` spreadsheet
- Works with no internet connection once it has been opened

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
