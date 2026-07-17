# Coffee Friday · Jeopardy 🚀

A browser-based Jeopardy game for Rocket Health's office **Coffee Friday**, designed to run in **one browser** during a Google Meet call — no backend, no database, no player devices.

The host keeps **two tabs** open in the same browser:

- **`/host`** — the private control tab (pick clues, judge answers, keep score).
- **`/board`** — the read-only audience tab. **Screen-share only this tab** in Meet.

The two tabs stay in sync via the browser's `BroadcastChannel` API and `localStorage` — so refreshing either tab restores the game.

---

## Quick start

```bash
npm install
npm run dev
```

Then open the printed URL and:

1. Go to **`/host`** in one tab (or click **Open Host** on the landing page).
2. Open **`/board`** in a second tab and share that tab in Meet.
3. Add players, click a cell, judge, and play.

Build for production:

```bash
npm run build      # outputs to /dist
npm run preview    # serve the production build locally
```

---

## How to play (host)

1. **Add players** by name in the right-hand panel. Everyone starts at 0. Remove a player with the ✕ next to their score.
2. **Pick a clue** — click any cell. It opens full-screen on **both** tabs. The host tab also shows the **correct response**; the audience does not see it yet.
3. Players answer out loud (verbal / raise-hands — there are no digital buzzers). The host decides who responded.
4. Optionally click **Reveal answer to audience** to show the response on the board tab.
5. **Judge:** pick who answered, then:
   - **Correct** — adds the clue's value to that player.
   - **Wrong** — deducts the value (classic Jeopardy).
   - **Close · no score** — closes with no score change.

   All three mark the cell **used**. Misclicked a cell? Use **✕ Cancel** to back out without using it.
6. The **scoreboard** updates live on both tabs; the leader gets a 👑.
7. **Reset game** clears the board and zeroes every score (keeps the same players), with a confirm.

## Master View ("fancy mode")

Toggle **Master View** on the host to broadcast a special flex mode to the board:

- Every point value on the board becomes the letter **"W"** (open clues too).
- **Confetti** fires when you switch it on, and again on each **Correct** answer while it's active.
- The board gets a fancier animated gradient/glow theme.

**Scoring stays real.** Master View is cosmetic only — Correct/Wrong still use each clue's real numeric value under the hood, so scores remain sensible. (If you'd rather every correct answer be a flat "W" tally, that's a small change in `src/views/HostView.jsx`.)

---

## Editing the questions

All content lives in **`src/data/questions.json`** — hand-edit it before each event. Shape:

```json
{
  "categories": [
    {
      "name": "Category Name",
      "clues": [
        { "value": 14,  "clue": "Prompt shown to players.", "answer": "What is ...?", "used": false }
      ]
    }
  ],
  "players": []
}
```

- **5 categories**, **6 clues each**.
- Point values, top to bottom: **14, 56, 132, 241, 357, 358** (same across every column).
- Leave `used: false` and `players: []` — those are managed at runtime.
- After editing, restart `npm run dev` (or redeploy). If a game is already in progress in the browser, use **Reset game** (or clear the `jeopardy-game-state` key in localStorage) to pick up new questions.

---

## Deploying to Vercel

This is a static Vite front-end — Vercel auto-detects it.

- Build command: `npm run build` · Output directory: `dist`.
- `vercel.json` adds an SPA rewrite so `/board` and `/host` don't 404 on refresh:

  ```json
  { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
  ```

> **Note:** `BroadcastChannel` + `localStorage` sync is **per-browser, same-origin**. Both tabs must be the **same browser on the host's machine** — this is by design (it's what the two-tab + screen-share workflow needs). It is not a multi-device/remote sync.

---

## Project structure

```
src/
  components/
    Header.jsx         Branding header (Jeopardy! + Rocket Health)
    Board.jsx          The 5×6 category grid
    ClueCell.jsx       A single cell (value or "W", used state)
    ClueOverlay.jsx    Full-screen open-clue view
    Scoreboard.jsx     Players + scores, leader highlight
    HostControls.jsx   Add players, Master toggle, reset
    JudgePanel.jsx     Reveal + judge buttons (inside the overlay, host only)
  views/
    Landing.jsx        / — entry page with links to both tabs
    BoardView.jsx      /board — read-only audience view
    HostView.jsx       /host — read + write control view
  state/
    useGameSync.js     BroadcastChannel + localStorage sync hook
    initialState.js    Builds runtime state from questions.json
    confetti.js        Confetti burst + useConfettiOnPing hook
  data/
    questions.json     Hand-editable categories & clues
  App.jsx              Router (/, /host, /board)
  main.jsx             Entry
  index.css            All styles (classic look + Master View theme)
```

## Not included (v1 scope)

No backend/database, no digital buzzers, no timer, no Daily Double or Final Jeopardy, and no in-app question editor (edit the JSON). Clean seams are left for these as later additions.
