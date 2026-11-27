# Pocket Ledger

A simple expense tracker you install on your phone's home screen. It works offline, and your data stays on your device. There are no accounts and no server.

## Features

- Add an expense in a few taps: amount, category, note, date, and how you paid
- Tap any expense to edit or delete it (with Undo)
- A monthly total compared with the previous month
- A monthly budget with a progress bar and a "you can spend about X a day" guide
- Daily spending bars and a breakdown by category (tap a category to filter)
- Search, and browse past months
- Back up to a `.json` file, restore from it, or export a `.csv` spreadsheet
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
| `app.js` | All app logic, including storage, backup and export |
| `sw.js` | Service worker that makes the app work offline |
| `manifest.webmanifest` | App name, icons and home-screen settings |
| `icons/` | Home-screen and browser icons |
