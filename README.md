# Forma — Mini E-Commerce App

A responsive front-end shopping cart project built with HTML, CSS and vanilla JavaScript.

## Run locally
1. Extract the ZIP.
2. Open the `ritesh-mini-shop` folder in VS Code.
3. Open `index.html` with Live Server (or double-click it).

## Features
- 8 products rendered dynamically from a JavaScript array
- Category filters
- Add to cart, change quantity, and remove items
- Automatic subtotal, delivery fee and grand total
- ₹40 delivery fee when subtotal is below ₹500; free delivery at ₹500+
- INR formatting with `toLocaleString`
- Cart persistence using `localStorage`
- Checkout preview modal; demo only, no payment collected
- Responsive layout

## Files
- `index.html` — page structure
- `style.css` — responsive styling
- `script.js` — product data and cart logic

## Submission note
Chosen option: Mini E-Commerce App.
Totals are calculated using `reduce()` over cart quantities. A ₹40 delivery fee is added when the subtotal is greater than ₹0 and less than ₹500; delivery is free for orders of ₹500 or more. The cart is saved in localStorage.
