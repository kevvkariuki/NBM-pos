# Nairobi Bike Medic POS

A website POS that can be installed as an app (PWA). Built with plain HTML, CSS and JavaScript, so it is easy to open in VS Code and publish on Vercel.

## What it does

- POS with your services and website prices already loaded
- Search and category filters
- Cart, quantity, custom items, discount, tax setting
- Customer name, phone, bike and location
- M-Pesa, Cash, Card, Bank Transfer, Credit / Balance
- Amount paid, change / balance, M-Pesa code
- Receipt: print, copy, WhatsApp
- Hold sale
- Sales history and CSV export
- Edit items, prices, categories and stock on site
- Reports: today, 7 days, 30 days, all time
- Backup export and import
- Installable app and offline use after first load

## Edit on site

Tap **Edit Items / Prices**.

Default PIN: `1234`

Change the PIN in **Settings** after first login.

## Run in VS Code

1. Unzip this folder.
2. Open the folder in VS Code: **File > Open Folder**.
3. Optional: install the **Live Server** extension, right-click `index.html`, then **Open with Live Server**.
4. You can also just open `index.html` in Chrome, but Live Server is better for testing the installable app.

## Publish on Vercel

Option A, GitHub:
1. Create a GitHub repository.
2. Upload all files in this folder.
3. Go to Vercel, **Add New > Project**, import the repository.
4. Framework Preset: **Other**.
5. Build Command: leave empty.
6. Output Directory: leave empty or `.`.
7. Deploy.

Option B, Vercel CLI:
```bash
npm i -g vercel
vercel
vercel --prod
```

## Install as an app

Open the Vercel link in Chrome on Android, tap the browser menu, then **Install app** or **Add to Home screen**.
On iPhone Safari: **Share > Add to Home Screen**.

## Important data note

This first version saves items, settings and sales in the browser on that device using localStorage. It works offline and is fast, but it does not sync between phone and laptop yet.

Export a backup regularly from **Settings > Export Backup**.

Next upgrade when ready: connect Supabase or Firebase for login, cloud sync, multi-device sales, staff accounts and shared stock. M-Pesa automatic confirmation would need Daraja API integration.

## Files

- `index.html` page structure
- `styles.css` design
- `app.js` POS logic and default price list
- `manifest.webmanifest` app install settings
- `service-worker.js` offline cache
- `icon.svg` app icon
- `vercel.json` Vercel settings
# NBM-pos
