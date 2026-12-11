# Spice Route — Restaurant Website

A responsive one-page restaurant site built with plain **HTML, CSS and JavaScript** (no frameworks, no build step).

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page structure: header, hero, about, menu, gallery, reviews, reservation form, footer |
| `style.css` | Design system (colours, type, buttons, cards), layout and all responsive breakpoints |
| `script.js` | Mobile nav, menu filtering, review slider, lightbox, form validation, scroll animations |

## Run it

Just open `index.html` in any browser — that's it.

For a local server (optional):

```powershell
# From this folder, with Python installed
python -m http.server 5500
# then open http://localhost:5500
```

## Things you can easily change

- **Branding** — search for "Spice Route" in `index.html`, and the `SR` mark.
- **Colours & fonts** — edit the CSS variables at the top of `style.css` (`--green`, `--gold`, `--cream`, etc.).
- **Menu items** — duplicate any `<article class="menu-card" data-category="...">` block. Categories are:
  `starters`, `mains`, `breads`, `desserts`, `drinks`.
- **Reviews** — edit the `quotes` array at the top of the "testimonials" section in `script.js`.
- **Photos** — replace the Unsplash URLs with your own images (a local `images/` folder works too).
- **Hours / address / phone** — in the reservation section and footer of `index.html`.

## Features

- Sticky, blur-on-scroll header with active-section link highlighting
- Animated hero stats, marquee strip, scroll-reveal sections
- A fixed, translucent background scene with 26 slowly moving shapes (rings, blobs, dots, leaves)
- Filterable menu with category counts, live search and a friendly no-results state
- Dish quick-view modal (image, price, tags, reserve CTA) with keyboard focus trap
- Gallery with keyboard-friendly lightbox (Esc / backdrop to close)
- Auto-rotating review slider with dots, arrows and hover-pause
- Reservation form with inline validation, date limits and success message
- Newsletter signup, toast notifications, back-to-top button
- Mobile hamburger menu, responsive down to small phones
- Respects `prefers-reduced-motion`

> Note: reservation and newsletter forms are front-end demos — connect them to your backend, email service or WhatsApp API to go live.
