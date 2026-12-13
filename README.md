# Probability Distributions: a learning guide

The finished guide is one file: **`index.html`** at the top of the repository. GitHub Pages serves it at https://octasmuff.github.io/probability-distributions/. To run it locally, open it in a browser, or serve this folder:

```
python -m http.server 8000
```

and visit http://127.0.0.1:8000. It needs an internet connection for the fonts and maths typesetting (KaTeX). Without one, the lessons, questions and progress still work, but formulas show as raw LaTeX source.

`original/probability-distributions.html` is an untouched copy of the version this was built from.

## Layout

| Path | What it is |
| --- | --- |
| `src/modules.json` | The course map: modules, their lessons in order, and which lessons are optional ("Going deeper"). |
| `src/content/<module>/NN-<slug>.html` | One file per lesson. Edit these to change what learners read. |
| `src/content/home.html` | The home screen (continue card, streak, reviews, puzzle, path, badges). |
| `src/content/skills.html` | The "Your skills" page (the detailed mastery dashboard). |
| `src/data/missions.json` | Each module's opening mission: the hook question, options, answer, solution and "where this matters". |
| `src/data/puzzles.json` | Extra puzzles for the daily puzzle rotation (the mission hooks also join the rotation). |
| `src/data/placement.json` | The 5-question placement check and its pass mark. |
| `src/data/game.json` | "Name that distribution" rounds. |
| `src/styles/guide.css` | The original course styles. |
| `src/styles/engage.css` | Styles for lessons, home, wins, reviews, missions and the game. |
| `src/scripts/guide-runtime.js` | The original course code: questions, charts, mastery tracking. |
| `src/scripts/engage.js` | The engagement layer: lesson routing, resume, streaks, spaced review, wins, missions, placement, puzzle, game, gentle hints. |
| `tools/build.py` | Builds `src/` into `index.html`. |
| `tools/icons.py` | The line-icon set (one 24px grid, round strokes). Each module's `badge` in `src/modules.json` names its icon; to add an icon, add a `<symbol>` body to `ICONS`. |
| `tools/migrate.py` | The one-time conversion of the original file into `src/`. **Running it again overwrites the lesson files**, so only re-run it if you want to redo the conversion from `original/`. |
| `tests/test_guide.py` | Browser tests for the built page. |

## Everyday editing

1. Edit a lesson file in `src/content/…`, a data file in `src/data/`, or the styles/scripts.
2. Rebuild:
   ```
   python tools/build.py
   ```
   It prints a short report (lessons, core words, estimated core minutes) and also writes it to `tools/build-report.json`.
3. Test:
   ```
   python tests/test_guide.py
   ```
   or a subset, e.g. `python tests/test_guide.py --only lesson,review`. The full run includes `all-lessons`, which opens every lesson and takes several minutes.

To add a lesson, create the HTML file and add an entry to the module's `lessons` list in `src/modules.json`: `{"file": "…html", "title": "…", "optional": false}` (`true` for a Going deeper lesson). Lessons are numbered by their position in the list.

Reading time, takeaways for the win screen, the "Up next" teaser and the "Maths used here" toolkit links are worked out by the build from each lesson's text, so there is nothing to keep in sync by hand.

## Learner progress

Progress is kept in the browser's localStorage:

- `probability-guide-engage-v1`: lessons done, current lesson and scroll position, streak days, review queue, missions, puzzles, placement, badges, game best.
- `probability-course-progress-targeted-v2`: the original course's answers, XP and skill mastery.

Clearing site data resets both. Changing a question's `data-toy-id` makes it a new question as far as saved answers and reviews are concerned.

## Requirements for the tests

```
pip install playwright beautifulsoup4 lxml
python -m playwright install chromium
```

Screenshots from the tests are saved to `tests/screenshots/`.
