# JavaScript Calculator

A responsive calculator built with HTML5, CSS3 and vanilla JavaScript (no libraries, no build step).

## Features

- Keypad 0-9 and decimal point (one per entry, max 15 digits)
- Add, subtract, multiply, divide with explicit JavaScript operators; chained operations run left to right
- Percentage: alone it divides by 100; after `+` or `-` it is a percentage of the first number (`200 + 10%` = 220)
- `C` clears the current entry and keeps the pending operation; `AC` resets everything; backspace removes the last digit
- Error handling: division by zero and oversized results show `Error` with an explanation; the next key press starts fresh
- Keyboard support: digits, `. + - * / %`, `Enter`, `Backspace`, `C`, `Esc`
- Responsive layout: CSS Grid keypad, media queries for narrow and short screens, light and dark themes

## Files

| File | Role |
|---|---|
| `index.html` | Calculator form, buttons, read-only display, message area |
| `style.css` | Layout, theme, responsive rules |
| `script.js` | State, actions, validation, DOM rendering, event listeners |

## Run locally

Open `index.html` in any browser, or serve the folder: `npx serve .`

## Deploy on GitHub Pages

1. Create a GitHub repository (for example `javascript-calculator`) and push these files to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "JavaScript calculator"
   git branch -M main
   git remote add origin https://github.com/<your-username>/javascript-calculator.git
   git push -u origin main
   ```
2. In the repository open **Settings > Pages**.
3. Under **Build and deployment**, set Source to **Deploy from a branch**, pick `main` and `/ (root)`, then Save.
4. After a minute the site is live at `https://<your-username>.github.io/javascript-calculator/`.
