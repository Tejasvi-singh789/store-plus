# Atelier Demo: featured product and shop

Plain HTML, CSS and vanilla JavaScript. No frameworks, libraries or build step.

## Run it
Open `index.html`, or run `python3 -m http.server 8000` and visit http://localhost:8000

## Features
- Featured product with colour and size selection and live stock
- Product listing with search, category filter, price sort and wishlist
- Cart drawer with quantity controls, removal, subtotal and free-shipping progress
- Stock limits shared across the whole page
- Cart and wishlist saved in `localStorage`
- "You may also like" carousel

## Structure
`js/data.js` holds the catalogue, `js/app.js` the state, rendering and events, `css/styles.css` the mobile-first styles, and `images/` original placeholder illustrations.

## Decisions
- Cart entries are keyed by product, colour and size, so every part of the page reads the same stock.
- Saved data is validated when loaded, in case storage is blocked or out of date.
- The cart uses the native `dialog` element.
- Page content is built with `textContent`, not `innerHTML`.

## With more time
Product detail pages, real photography, automated tests and a Shopify Liquid version.

Built with help from an AI coding assistant (Claude).
