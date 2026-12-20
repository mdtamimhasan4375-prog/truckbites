# TruckBites — Food Truck Locator & Menu

A complete street-food collective website in a poster style (charcoal ink, mustard yellow, tomato red, cream; bold condensed headings, sticker badges, dashed route lines). Eight fictional owner-run food trucks roam a fictional city; visitors find who's serving now, order ahead for pickup, book catering and collect loyalty stamps.

## Pages
- `index.html` — hero with today's serving strip, next-truck countdown, most-ordered dishes, fleet preview, reviews, nearby-alerts signup
- `trucks.html` — locator: stylised SVG street-grid map with clickable pins and dashed route (no external map tiles), search, cuisine filter, open-now toggle, max-distance slider, sort by distance/rating/queue
- `truck.html?id=` — truck detail: today's stop, 7-day schedule generated relative to the current date, its dishes, reviews, call/directions
- `menu.html` — 24 dishes across mains/sides/drinks/desserts with search, category chips, truck/dietary/heat filters, price slider, sorting, favourites, sold-out flags
- `item.html?id=` — dish page with priced extras, spice level, quantity, live total, nutrition, allergens, reviews, related dishes
- `schedule.html` — weekly schedule for all trucks by day, plus nearby-alerts signup (area, cuisines, channel)
- `catering.html` — three private-hire packages, guest/add-on/travel estimator, validated booking form
- `checkout.html` — pickup truck + time-slot selection, promo codes (FIRSTBITE 20%, TRUCK10 10%, CREW15 15%), validation, order confirmation with number and status stages
- `login.html` / `signup.html` / `forgot.html` — accounts with salted SHA-256 password hashes kept only in the browser
- `dashboard.html` — orders with reorder, favourites, catering bookings, alerts (pause/delete), stamp card (8th main free), profile edit, logout; guarded when logged out
- `about.html`, `contact.html`, `faq.html`, `policies.html`

## Features
- Shared header/footer/cart drawer/toast/mobile action bar rendered by `app.js`; cart drawer shows stamp-card progress
- Everything persists in `localStorage`: cart, favourites, accounts/session, orders, catering bookings, alerts, theme, contact messages
- Open-now / next-stop logic computed from the real clock against each truck's weekly stops, so statuses and countdowns are always realistic
- Dark/light theme toggle, phone-responsive, form validation and toasts throughout, every button and link wired

## Images
16 free-license Pexels photographs downloaded into `images/` (no hotlinking); sources and licence in `images/SOURCES.md`.

Static HTML/CSS/JS only — GitHub Pages compatible, no build step.
