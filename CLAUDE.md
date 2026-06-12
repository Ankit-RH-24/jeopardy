# CLAUDE.md — The Last Session

Context file for Claude Code. Keep this at the project root next to `the-last-session.html`.

## What this is

A browser-based, mobile-first murder-mystery game built for **Rocket Health** (a mental-health org). It runs as the centrepiece of a weekly internal event ("Coffee Friday"). The point is engagement: a single async case anyone can play in ~20–30 minutes whenever they have a gap between sessions, with a shared leaderboard revealed at the end of a 24-hour window. Players are psychologists — smart non-gamers: mechanics must stay trivially understandable while the deduction stays genuinely challenging.

Tone is **playfully suspenseful** (cozy-noir, clearly fictional). Audience is psychologists, so keep it light and never grim.

## Current state

- Main file: **`the-last-session.html`**. No build step, no framework, no package manager. Vanilla HTML/CSS/JS.
- Production files: **`api/board.js`** (leaderboard serverless function), **`board.html`** (host-only standings/reveal page), **`vercel.json`** (rewrites), **`.vercelignore`**.
- Optional artwork lives in **`assets/portraits/`** and **`assets/scene/`** (see `assets/README.md`). Images load by convention and **fall back gracefully if absent** — the game runs fine with an empty `assets/`. This is now a multi-file deploy (still trivial on any static host).
- Only external dependency: Google Fonts (Fraunces, Spectral, Courier Prime) via `<link>`. Everything else is inline.
- Plays end-to-end: cinematic intro → briefing → investigation → verdict → leaderboard.

## How to run / test

```bash
# Local preview (any static server works)
python3 -m http.server 8000   # then open http://localhost:8000/the-last-session.html

# Syntax-check the inline script after edits
python3 -c "import re;open('check.js','w').write(re.search(r'<script>(.*)</script>',open('the-last-session.html').read(),re.S).group(1))" && node --check check.js && rm check.js
```

## File anatomy (`the-last-session.html`)

- `<style>` — all CSS. Design tokens live in `:root` (`--ink`, `--ink2`, `--paper`, `--red`, `--brass`, `--teal`, `--line`). Aesthetic is a "case file under a desk lamp": dark ink background, aged-paper cards, evidence-red + brass accents.
- Markup sections by id: `#cine` (title sequence), `#intro` (name entry), `#brief` (briefing), `#game` (holds `#panel-scene`, `#panel-suspects`, `#panel-accuse`), `#result`, `#room` (full-screen interrogation overlay), `#ov` (bottom-sheet chooser).
- `<script>` — all logic. Key pieces:
  - `inkblot(seed)` — generates a deterministic, symmetric Rorschach SVG. The **fallback** portrait when no image file is present.
  - `face(s)` — renders a suspect portrait `<img>` from `assets/portraits/<slugify(name)>.webp`, with `onerror` falling back to `inkblot(seed)`. Used in the lineup, partner cards, and the interrogation room. Scene cards similarly load `assets/scene/<lead.id>.webp` (removed on error).
  - `SUSPECTS[]` — 6 partners. Each has forensic traits `hand / drink / tell / scent`, a `method` (family key), plus narrative fields `read, journal, journal2, vance, bond, jreact, close, motiveLabel, motiveFull, motiveNote, alibi, spin, point (+pointTarget/pointTrait), access`, and rapport fields `reflect / ryes / rno` (see the Listen mechanic).
  - `FAMILY_SYMPTOM / FAMILY_TAG` — the free body clue narrows the method to a *family*; `INSTRUMENTS` (2 per family) and `INSTRUMENT_DETAIL` — the exact instrument, randomized per session, earned from suspects' `access` answers or the liar's confession.
  - `OBS / OBS_TAG / ACCESS_TAG` — oblique observation copy (suspect side) and its casebook digests; the scene side stays explicit.
  - Flow: `openFile → playCine → showBrief → beginGame`.
  - Scene: `sceneLeads[]` (free, tap-to-reveal) → `buildScene()`.
  - Interrogation: `QUESTIONS[]` → `openRoom / renderRoom / ask / closeRoom`. Rapport ("Listen"): `openReflect / resolveReflect` via the chooser sheet; per-partner options live in `convo[i].rapportOpts`.
  - Storm-out salvage: `addOfficeLead(i)` appends a paid scene card; `salvage` counts tosses, `updatePen()` shows combined penalties.
  - Casebook: `casebookItems()` builds the fact list; `renderCasebook()` fills the verdict tab + the in-room `#cbPill` counter; `openCasebook()` shows it in the bottom sheet without leaving the room.
  - Verdict: `openSlot / pickSlot / submitVerdict`.
  - Result: `rankOf()` (detective rank stamp), `shareCard()` (spoiler-safe clipboard card built in `finish()` as `shareText`).
  - Leaderboard: `submitScore` POSTs to `api/board` — host-sealed; players never see standings (see Deployment).
  - Ambient score: procedural Web Audio (no audio file). `ensureAudio/startAudio/toggleSound` build a looping A-minor noir pad (`CHORDS` Am·Fmaj7·Dm7·E7 + sine `BASS` + sparse `PENTA` twinkle) through a synthesized convolver reverb. The score underscores the investigation: it starts on `beginGame` (the Begin-investigation gesture — autoplay-safe; the cinematic and briefing stay silent, so there's no unmutable window) with a 2.5s fade-in, and `finish()` fades it out (the result screen has no control). Two `.sound-toggle` speaker buttons mount it where music plays — one in the top bar right of the timer (`#soundToggle`, inside `.tb-r`), one in the interrogation-room header (`#soundToggleRoom`). `toggleSound`/`updateSoundBtn` operate on all `.sound-toggle` at once so both stay in sync; the choice persists in `localStorage` (`ls:sound`). The top bar uses `.tb-l{min-width:0;…ellipsis}` + `.tb-r{flex:none}` so a long consultant name truncates rather than pushing the timer/button off-screen on narrow phones. Keep it asset-free and respect the saved mute pref.

## Game logic & design invariants — DO NOT break these

1. **The culprit is randomized every session** (`killer = Math.floor(Math.random()*6)`). This is the anti-spoiler mechanism — a colleague's answer must be useless to the next player. Never hardcode a fixed killer. Also randomized per session: `instrument` (one of the killer's method family's two variants — prevents week-over-week metagaming), `tornSet` (the killer's journal page plus 2 random decoys), and `liar` (always ≠ killer — the liar's confession payoff depends on their innocence).
2. **The forensic grid must stay fair.** Each suspect is identified by the unique combination of 4 traits. Every individual trait *value* is shared by 3 of the 6 suspects, so no single clue ever names the killer; methods come in pairs. If you edit `SUSPECTS`, re-run this check and keep it passing:

   ```bash
   node -e 'const S=[/* paste hand/drink/tell/scent/method for all 6 */];
   const t=S.map(s=>[s.hand,s.drink,s.tell,s.scent].join("|"));
   let u=true;S.forEach(k=>{if(S.filter(s=>s.hand==k.hand&&s.drink==k.drink&&s.tell==k.tell&&s.scent==k.scent).length!==1)u=false;});
   console.log("distinct+solvable:",new Set(t).size===6&&u);
   ["hand","drink","tell","scent"].forEach(a=>{const c={};S.forEach(s=>c[s[a]]=(c[s[a]]||0)+1);if(Object.values(c).some(v=>v<2))console.log("BAD singleton:",a);});'
   ```
3. **Intended solve route** (so changes don't trivialize it). The three verdict blanks are earned on three braided threads — keep them independent:
   - **WHO**: the scene gives the killer's trait fingerprint *explicitly* and free; the suspect side costs patience and is *oblique* (smudged ink → left-handed, "clinic corridor" → antiseptic). `point` gossip is **always true** and embeds exactly one real trait of the accused (`pointTarget`/`pointTrait`) — a cheap hearsay channel. The torn journal pages are a 3-candidate corroborator (killer always among them).
   - **HOW**: "The Body" gives only the family *symptom* (blow / puncture / heart-stopped → 2 of 6 instrument options); the exact instrument comes from the `access` answer of either pair-mate of the killer's family, or from the confronted liar. **Fairness rule: both pair members append the identical `INSTRUMENT_DETAIL` — never make it asymmetric.**
   - **WHY**: `motiveLabel`s are neutral and deliberately confusable in pairs (call/report, secret/discovery, chair/name); they decode only via the suspect's `spin` answer (`motiveNote` lands in the casebook) or their journal page — and the killer's page is always torn, so the killer's `spin` is the guaranteed path. One paid fallback: when a partner storms out, an office-search card appears on the scene (`addOfficeLead`) revealing **only their `motiveNote`** at +60s — never traits, never the instrument. Keep it motive-only; it exists so a burned killer doesn't dead-end the WHY thread.
   - Writing rules for any new narrative content: **write the secret, never the night** (all emotion is about the suspect's secret, which exists in every randomization); Vance never exculpates anyone or narrows by trait; every alibi states an explicit exit time; `jreact` must read correctly whether the suspect's page is intact or torn; `read/vance/bond/jreact` must never contain a trait word (antiseptic/sandalwood/coffee/tea/spiral/margin).
4. **Verdict requires all three** (who + why + how) and must **never reveal which blank is wrong** — only that the case doesn't hold (Obra Dinn rule). Wrong verdict = +60s; each office toss (`salvage`) = +60s; both land in the final time. Correct = `who===killer && why===killer && how===instrument`. The result screen stamps a **detective rank** (`rankOf()`: Surgical ≤9 q / Sharp ≤16 q, both clean; ≤1 wrong = Thorough; else Bloodhound — listening and office tosses don't count as questions), and the **share card** (`shareText`) must stay spoiler-safe: time, questions, tries, rank only — never who/why/how, in any phrasing.
5. **Interrogation patience:** 5 per partner against 12 questions (4 observe ·1, 6 ask ·1, 2 press ·2 — `jread` gated on the journal lead, `confront` on sign-in), plus one free **Listen** action (rapport). Rapport rules: once per partner, costs 0, can never trigger a storm-out, and works even at 0 patience (the spent banner advertises this). The chooser offers 3 `reflect` lines — the partner's own plus 2 decoys drawn from other partners, **fixed per session in `rapportOpts`** (so reopening the sheet can't leak the answer by elimination). Picking the partner's own line = +1 patience, hard-capped at 5; a miss spends the chance harmlessly. The correct line must be inferable from that partner's free `read` paragraph — that's the skill check — and `reflect/ryes/rno` follow the same writing rules as `read/vance/bond/jreact`: no trait words, killer-neutral, about the person rather than the night. Asking when patience < cost triggers a permanent storm-out — but it is a **labeled gamble**: unaffordable questions are *dimmed/greyed* (dashed grey border, reduced opacity — the `.qbtn.risk` style) and keep a muted "they'll walk" tag, yet stay tappable. The dimming is deliberate — it must read visually *distinct* from affordable questions (do NOT let it match them, the original red-on-normal styling was confusing to non-gamers). Two hard rules survive any restyle: never remove the consequence label (an unsignposted storm-out reads as a bug); never truly disable the buttons (the gamble is the drama). Two teaching aids support this: a **one-time coach note** (`#coach`, gated on the `coached` flag — shown on the first interview only) primes how patience works. It is a **blocking focus overlay**: while it shows, `#room` carries the `coaching` class — a `.coachdim` scrim dims the whole room and intercepts every tap, with only the patience dots (spotlit by a pulsing teal outline) and the coach box raised above it; the player must press "Got it" to proceed. Keep the scrim tap-blocking and the spotlight paired with the copy that explains the dots. And a **spent banner** (`.spent-note`) appears at 0 patience to state plainly that anything more ends the interview. Difficulty dials, if asked to tune: patience count, press costs, wrong-verdict penalty (+60s → +90s if the leaderboard shows brute-forcing), and whether the casebook translates oblique observations into trait words (currently it stays semi-digested).
6. **Mobile-first UX rules:** all tap targets ≥ ~48px with spacing; one suspect per screen (the room overlay); buttons say exactly what they do; casebook carries the memory load; chooser is a bottom sheet. Don't regress these.

## Deployment (production: Vercel)

The leaderboard is **host-sealed by design**: players POST their score to `api/board` and see only "your time is on the record" plus a participant count — standings render nowhere in the game. Only the host can read them, at **`/board`** (`board.html`), unlocked with the `BOARD_KEY` secret. The host page has a reveal-one-by-one mode (last place first, winner last — the Coffee Friday moment), plus Refresh and Wipe-for-new-week.

Pieces:
- `api/board.js` — zero-dependency Vercel serverless function on **Upstash Redis (REST)**. Keeps the best time per player name; data shape `{name,time,q,wrong,ts}` sorted by `time` then `q`. POST = submit (validated), GET/DELETE require `?key=BOARD_KEY`.
- Env vars: `KV_REST_API_URL` / `KV_REST_API_TOKEN` (injected automatically by the Upstash integration from the Vercel Marketplace; plain `UPSTASH_REDIS_REST_*` names also work) and `BOARD_KEY` (set manually — the host secret).
- `vercel.json` — rewrites `/` → the game, `/board` → the host page. `.vercelignore` keeps `assets/_src` masters, docs and the teaser out of the deploy.
- The game **degrades gracefully without the API** ("shared board unavailable — your time still counts"), so local/static testing still works.

Deploy steps: `vercel` (CLI) or Git import → add the Upstash Redis integration in the Vercel dashboard → set `BOARD_KEY` → redeploy. Caveat: Vercel's free Hobby plan is licensed non-commercial; for a by-the-book company deploy use a paid plan or port to Cloudflare Pages (the function is small and portable).

Distribution test before sending org-wide: deploy, have 2–3 people set scores, confirm the count increments for players and all entries appear at `/board` with the key.

## Roadmap (next up)

1. **Images.** Portraits (a) and scene-lead thumbnails (b) are **wired** via the `/assets` layout with inkblot fallback — drop `.webp` files per `assets/README.md`. Still open: (c) a title-card background for the cold open (`#cine` is currently a flat dark fill).
2. **Deployment** — code + backend are ready (see above); remaining: run the Vercel deploy, add the Upstash integration, set `BOARD_KEY`, distribution-test.
3. **Discussed-but-not-built options:** weekly rotating cases (the engine already swaps `SUSPECTS` cleanly), difficulty tiers, and a host "debrief" view for the 24-hour reveal. (The spoiler-safe share card, in-room casebook, rapport/Listen mechanic, detective ranks, and storm-out office search shipped in v4.)

## Conventions

- No dependencies beyond the Google Fonts link unless there's a strong reason; prefer keeping it single-file and dependency-free.
- Match the existing visual tokens and copy voice (Courier Prime for labels/stamps, Fraunces for display, Spectral for body; playful-suspenseful prose).
- Respect `prefers-reduced-motion` (already handled for the cinematic).
