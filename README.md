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
