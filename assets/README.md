# assets/ — artwork for The Last Session

Drop image files here with the **exact names** below. The game loads each one
automatically; if a file is missing it silently falls back (portraits → the
inkblot SVG, scene thumbnails → no image). So you can add art one piece at a
time and the game never breaks.

**Format:** `.webp` (best size/quality). Keep each file lean — aim < 80 KB for
portraits, < 120 KB for scene thumbnails, so the page stays fast on mobile.

**Aesthetic:** cozy-noir "case file under a desk lamp" — muted, slightly aged,
playfully suspenseful, clearly fictional. Never grim (audience is psychologists).
Illustrated, not photoreal. The code already adds a subtle grayscale/sepia tint,
so deliver art with a little color and let the CSS pull it toward the mood.

## Portraits — `assets/portraits/`  (square, ~512×512)

Illustrated mugshots, head-and-shoulders, neutral case-file framing.

| File                          | Character                          |
|-------------------------------|------------------------------------|
| `vivian-reyes.webp`           | Dr. Vivian Reyes — CBT, Senior Partner; sharp, scrubbed hands, clinical |
| `marcus-hale.webp`            | Dr. Marcus Hale — Psychoanalysis; watchful, lets silence sit, sandalwood |
| `priya-anand.webp`            | Dr. Priya Anand — Child Psychology; warm, quick to smile |
| `theo-okafor.webp`            | Dr. Theo Okafor — Neuropsychology; precise, careful, lab-tidy |
| `lena-sokolova.webp`          | Dr. Lena Sokolova — Trauma Specialist; calm surface, never quite still |
| `anil-varma.webp`             | Dr. Anil Varma — Clinical, Junior Partner; eager, over-explains |

Filenames are derived from each suspect's name by `slugify()` in the HTML —
if you rename a suspect, the expected filename changes to match.

## Scene thumbnails — `assets/scene/`  (landscape, ~640px wide, 16:10)

Small evidence images, one per lead. Optional — add the ones that read well as a
picture; skip the abstract ones if they don't (the card just shows text).

**Format note:** scene thumbnails are loaded as **`.jpg`** (the HTML reads
`assets/scene/<id>.jpg`). Keep them ~640px wide and < 80 KB so the page stays
fast on mobile. (Portraits stay `.webp`; only scene images differ.)

| File           | Lead                  | Subject suggestion                          |
|----------------|-----------------------|---------------------------------------------|
| `journal.jpg`  | Vance's Session Journal | a worn notebook, ragged edges where pages were torn out |
| `method.jpg`   | The Body              | tasteful crime-scene tableau at a records desk (no gore) |
| `hand.jpg`     | The Coroner's Note    | a coroner's diagram / faxed evidence sketch  |
| `drink.jpg`    | The Cold Mug          | an untouched mug on a desk                   |
| `tell.jpg`     | The Notepad           | a notepad with inked spirals / margin scribbles |
| `scent.jpg`    | The Air               | a wisp of cologne / antiseptic bottle, evocative |
| `signin.jpg`   | Front-Desk Sign-In    | a clipboard sign-in sheet at a reception desk |
| `dicta.jpg`    | The Dictaphone        | a vintage dictaphone with spooled tape       |
| `lastpage.jpg` | The Last Entry        | a single handwritten journal page under lamplight |
| `search.jpg`   | [Partner]'s Office    | an office mid-search — open drawers, lifted blotter (shared by every storm-out salvage card) |
