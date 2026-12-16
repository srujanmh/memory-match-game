# Memory Match

A fast, polished card-matching memory game in plain HTML, CSS and JavaScript.

## Features

- Two board sizes: 4 × 4 (8 pairs) and 6 × 6 (18 pairs)
- 3D card-flip animation, with a glow when you find a pair
- Live move counter, timer and pair progress
- Best score per board size (fewest moves, then fastest time), saved in your browser
- Keyboard play: Tab to a card, Enter or Space to flip, Escape to start over after a win
- Respects `prefers-reduced-motion`
- No build step, no dependencies, no network calls

## How to run

1. Clone the repo:
   ```bash
   git clone https://github.com/srujanmh/memory-match-game.git
   cd memory-match-game
   ```
2. Open `index.html` in any modern browser.
   You can also serve the folder: `python3 -m http.server 8000`, then visit http://localhost:8000.

## How to play

Click a card to flip it, then flip a second one. If they match, both stay face up.
If not, they flip back after a moment. Find every pair in as few moves as you can.

## Tech used

- HTML5
- CSS3 (grid, 3D transforms, custom properties)
- Vanilla JavaScript (ES2015+), `localStorage` for best scores

## Project structure

```
index.html   markup and layout
style.css    theme, grid and flip animation
game.js      shuffling, turn logic, timer and scores
```
