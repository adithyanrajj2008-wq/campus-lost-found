# Campus Lost & Found 🔎

A clean, mobile-friendly website where students post items they **lost** or **found** on campus, and other students respond with **"This is mine"** or **"I found this"**.

No build step and no packages to install: it's plain HTML, CSS and JavaScript, so it deploys anywhere.

## Features
- **Home:** search, category shortcuts, live stats, recent posts, how-it-works and safety sections
- **Browse:** live search plus filters (Lost/Found, category, location, sort, hide returned). Filtered views have shareable links.
- **Item page:** details, plus a "This is mine" button (answer the finder's secret question) or an "I found this" button
- **Report forms:** a guided 3-step form with a live preview card, validation and photo upload (photos are resized in the browser)
- **My activity:** approve or reject claims, chat in-app once approved, mark an item as returned
- **Sign in** with a college email (it must end in `.edu` or `.ac.in`)
- Dark mode, a bottom tab bar on mobile, keyboard and screen-reader friendly

> **Note:** data is saved in each visitor's own browser (localStorage), so posts are not shared between devices. That's fine for a project demo. To make posts shared for everyone, connect a backend such as Firebase or Supabase later.

## Run it locally
Open `index.html` in your browser. That's it.

## Push to GitHub
```bash
cd campus-lost-found
git init
git add .
git commit -m "Campus Lost & Found website"
git branch -M main
git remote add origin https://github.com/<your-username>/campus-lost-found.git
git push -u origin main
```
(First create an empty repository called `campus-lost-found` on github.com.)

## Deploy on Vercel
1. Go to vercel.com and sign in with GitHub.
2. Click **Add New → Project** and import `campus-lost-found`.
3. Framework preset: **Other**. Leave the build command empty and the output directory as is.
4. Click **Deploy**. You'll get a link like `campus-lost-found.vercel.app` to share.

Every later `git push` redeploys the site automatically.

## Files
| File | What it does |
|---|---|
| `index.html` | Page shell: header, footer, mobile tab bar |
| `styles.css` | All styling, including light and dark themes |
| `app.js` | Pages, routing, forms and data |
| `vercel.json` | Makes links like `/report/found` open the app |
