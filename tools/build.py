"""Build index.html (at the repository root, where GitHub Pages serves it) from the source tree.

    python tools/build.py

Source layout (edit these):
    src/modules.json          module order, titles, groups, lesson list
    src/content/<module>/*.html   one file per lesson (HTML fragment)
    src/content/home.html     home page; src/content/skills.html  skills page
    src/data/*.json           missions, daily puzzles, placement check, game,
                              "Up next" previews, true stories woven into lessons,
                              short facts set into lesson paragraphs (weaves.json)
    src/styles/*.css          guide.css (lesson styling) + engage.css (layout)
    src/scripts/*.js          guide-runtime.js (charts/quizzes) + engage.js

The output is one self-contained HTML file (fonts and KaTeX load from a CDN;
without a connection the page falls back to readable plain-text maths).
"""
import html
import json
import math
import re
import sys
from pathlib import Path

from bs4 import BeautifulSoup

sys.path.insert(0, str(Path(__file__).resolve().parent))
import icons  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
OUT = ROOT / "index.html"

READING_WPM = 150          # maths-heavy reading pace
SECONDS_PER_QUESTION = 30

TOOL_RULES = [
    # (math-tools section id, label, regex over lesson source)
    ("math-combinatorics", "Combinatorics", r"\\binom|choose \$?m|factorial|N!|\\frac\{N!\}"),
    ("math-exponents", "Logs & exponents", r"\\log|\\ln\b|logarithm"),
    ("math-sigma-product", "Σ and Π notation", r"\\sum|\\prod"),
    ("math-derivatives", "Derivatives", r"derivative|\\frac\{d|differentiat"),
    ("math-integrals", "Integrals", r"\\int\b|\\int_|integral"),
    ("math-parts", "Integration by parts", r"integration by parts"),
    ("math-multivariable", "Jacobians", r"Jacobian|change of variables|partial derivative"),
    ("math-optimization", "Lagrange multipliers", r"Lagrange|constrained optimi"),
    ("math-linear-algebra", "Linear algebra", r"eigen|covariance matrix|determinant"),
    ("math-information", "Entropy & KL", r"entropy|KL divergence|Kullback"),
]
CONTENT_SKIP_TOOLS = {"mod-math-tools", "mod-examples", "mod-practice", "mod-glossary"}


def visible_soup(fragment: str) -> BeautifulSoup:
    soup = BeautifulSoup(fragment, "html.parser")
    for d in soup.select("details.recap, details.more-practice, details.studio-fold, script, style"):
        d.decompose()
    return soup


def plain_text(el) -> str:
    """Text as a reader sees it. get_text(" ") would put a space at every tag edge
    ("the <b>sample space</b>." -> "the sample space ."), so join with nothing and
    collapse the source's own whitespace instead."""
    return re.sub(r"\s+", " ", el.get_text()).strip()


def first_sentence(text: str, limit=170) -> str:
    """The first sentence, never cut inside a $...$ formula."""
    text = re.sub(r"\s+", " ", text).strip()
    end = len(text)
    for m in re.finditer(r"[.!?](?=\s|$)", text):
        if text.count("$", 0, m.end()) % 2 == 0:
            end = m.end()
            break
    s = text[:end]
    if len(s) <= limit:
        return s
    cut = s[: limit - 1].rsplit(" ", 1)[0]
    if cut.count("$") % 2:                      # the cut landed inside a formula
        cut = cut[: cut.rindex("$")].rstrip()
    return cut.rstrip(" ,;:") + "…"


def _norm(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip().lower()


# A section heading that repeats its lesson's title but is not the lesson's first
# heading marks a real break inside the lesson, so it gets its own wording.
SECTION_RETITLES = {
    "Joint probability: a complete route through the tree": "Follow one complete route through the tree",
}


def tidy_repeated_headings(fragment: str, lesson_title: str) -> str:
    """Remove headings the reader would see twice in one lesson:
    - a practice box titled with its section's name, usually the lesson title (already
      in the header) or the heading just above it; the box keeps "Quick practice";
    - the generic "Why the formula has this shape" on the second and later
      "From idea to formula" boxes of a lesson;
    - a mid-lesson section heading identical to the lesson title (see SECTION_RETITLES)."""
    if not any(k in fragment for k in ("toy-head", "formula-build", lesson_title)):
        return fragment
    soup = BeautifulSoup(fragment, "html.parser")
    changed = False
    title = _norm(lesson_title)
    heads = [h for h in soup.find_all(["h2", "h3"]) if not h.find_parent(class_=["toy-head", "formula-build"])]
    for i, h in enumerate(heads):
        if i > 0 and _norm(h.get_text()) == title:
            new = SECTION_RETITLES.get(lesson_title)
            if new is None:
                raise SystemExit(f"section heading repeats lesson title {lesson_title!r}: add it to SECTION_RETITLES")
            h.string = new
            changed = True
    seen = {title} | {_norm(h.get_text()) for h in soup.find_all(["h2", "h3", "h4"])
                      if not h.find_parent(class_=["toy-head", "formula-build"])}
    for h in soup.select(".toy-head h4"):
        if _norm(h.get_text()) in seen:
            h.decompose()
            changed = True
        else:
            seen.add(_norm(h.get_text()))
    generic = set()
    for h in soup.select(".formula-build h4"):
        k = _norm(h.get_text())
        if k in generic:
            h.decompose()
            changed = True
        generic.add(k)
    return str(soup) if changed else fragment


def _prose(text: str) -> str:
    """Escape hand-written prose for HTML. A backslash-dollar is a currency sign: KaTeX's
    auto-render scans each text node for $…$ pairs, so the sign goes in an element of its
    own, where it can never pair."""
    return html.escape(text, quote=False).replace("\\$", '<span class="cur">$</span>')


def _story_html(story: dict) -> str:
    """A true account set into the lesson's flow: the story itself (marked by a thin
    rule and a dateline), then a plain lesson paragraph that ties it back."""
    esc = _prose
    paras = "".join(f"<p>{esc(p)}</p>" for p in story["body"])
    return (f'<section class="lesson-story" aria-label="True story: {html.escape(story["title"])}">'
            f'<div class="ls-head"><span class="ls-kicker">{icons.use("book")}True story</span>'
            f'<span class="ls-dateline">{esc(story["dateline"])}</span></div>'
            f'<p class="ls-title">{esc(story["title"])}</p>{paras}'
            f'<p class="ls-source">Source: {esc(story["source"])}</p></section>'
            f'<p class="ls-turn">{esc(story["turn"])}</p>')


def story_words(story: dict) -> int:
    """Visible words a story adds to its lesson: the story block and its tie-back."""
    return len(visible_soup(_story_html(story)).get_text(" ", strip=True).split())


def weave_story(fragment: str, story: dict) -> str:
    """Insert a story after the one top-level element of the lesson whose text
    contains story["after"]."""
    soup = BeautifulSoup(fragment, "html.parser")
    want = _norm(story["after"])
    # A toolkit lesson is one big section; its stories go between that section's blocks.
    blocks = []
    for el in soup.find_all(recursive=False):
        if el.name == "section" and "math-tool-section" in el.get("class", []):
            blocks.extend(el.find_all(recursive=False))
        else:
            blocks.append(el)
    hits = [el for el in blocks if want in _norm(el.get_text(" "))]
    if len(hits) != 1:
        raise SystemExit(f"story {story['title']!r}: anchor {story['after']!r} matches "
                         f"{len(hits)} elements in {story['lesson']}, expected 1")
    hits[0].insert_after(BeautifulSoup(_story_html(story), "html.parser"))
    return str(soup)


# Facts are woven only into the lesson's own running text, never into practice
# questions, worked-example sets or the folded recaps.
WEAVE_SKIP = "details, .toy-ladder, .fx-set, .intuition-check, .mission-card, .notation-decoder"


def weave_facts(fragment: str, weaves: list) -> str:
    """Set each short fact into the paragraph holding its anchor sentence, straight
    after that sentence, as part of the lesson's own prose."""
    soup = BeautifulSoup(fragment, "html.parser")
    skip = set(soup.select(WEAVE_SKIP))
    blocks = [el for el in soup.find_all(["p", "li"])
              if not el.find(["p", "li"]) and not any(a in skip for a in el.parents) and el not in skip]
    for w in weaves:
        rx = re.compile(r"\s+".join(map(re.escape, w["after"].split())))
        hits = [(el, m) for el in blocks for m in rx.finditer("".join(el.strings))]
        if len(hits) != 1:
            raise SystemExit(f"weave in {w['lesson']}: anchor {w['after']!r} found {len(hits)} times "
                             "in lesson prose, expected 1")
        el, m = hits[0]
        # Find the text node in which the anchor ends; the fact goes right after it.
        pos = 0
        for node in el.strings:
            if pos + len(node) >= m.end():
                break
            pos += len(node)
        cut = m.end() - pos
        if node.parent is not el:
            raise SystemExit(f"weave in {w['lesson']}: anchor {w['after']!r} ends inside "
                             f"<{node.parent.name}>; end it on text that belongs to the paragraph itself")
        before, rest = soup.new_string(node[:cut]), node[cut:]
        span = BeautifulSoup(f'<span class="woven"> {_prose(w["text"])}</span>', "html.parser").span
        node.replace_with(before)
        before.insert_after(span)
        if rest:
            span.insert_after(soup.new_string(rest))
    return str(soup)


def lesson_meta(mod_id, fragment):
    vis = visible_soup(fragment)
    words = len(vis.get_text(" ", strip=True).split())
    questions = len(vis.select(".toy-step")) + len(vis.select(".intuition-check")) + len(vis.select(".mission-card"))
    minutes = max(3, math.ceil(words / READING_WPM + questions * SECONDS_PER_QUESTION / 60))
    full = BeautifulSoup(fragment, "html.parser")
    takeaways = []
    for card in full.select("details.recap .mb8-card.wide p"):
        takeaways.append(first_sentence(plain_text(card), 200))
        if len(takeaways) == 3:
            break
    tools = []
    if mod_id not in CONTENT_SKIP_TOOLS:
        scores = []
        for tid, label, rx in TOOL_RULES:
            n = len(re.findall(rx, fragment))
            if n >= 2:
                scores.append((n, tid, label))
        tools = [{"id": tid, "label": label} for n, tid, label in sorted(scores, reverse=True)[:3]]
    return {"words": words, "questions": questions, "minutes": minutes,
            "takeaways": takeaways, "tools": tools}


def main():
    modules = json.loads((SRC / "modules.json").read_text(encoding="utf-8"))
    data = {name: json.loads((SRC / "data" / f"{name}.json").read_text(encoding="utf-8"))
            for name in ("missions", "puzzles", "placement", "game")}
    # Each daily puzzle names the lesson that teaches what it needs (the page offers it
    # only once that lesson is done), so the name must be a real lesson.
    lesson_ids = {f"{m['id']}/{i}" for m in modules for i in range(1, len(m["lessons"]) + 1)}
    for q in data["puzzles"]:
        if q.get("needs") not in lesson_ids:
            raise SystemExit(f"puzzle {q['q'][:50]!r}: 'needs' must name a lesson, got {q.get('needs')!r}")
    previews = json.loads((SRC / "data" / "previews.json").read_text(encoding="utf-8"))
    stories = {s["lesson"]: s for s in json.loads((SRC / "data" / "stories.json").read_text(encoding="utf-8"))}
    weaves = {}
    for w in json.loads((SRC / "data" / "weaves.json").read_text(encoding="utf-8")):
        weaves.setdefault(w["lesson"], []).append(w)

    module_html = []
    guide_modules = []
    tool_lessons = {}
    lesson_cache = {}
    for mod in modules:
        for i, lesson in enumerate(mod["lessons"], 1):
            frag = (SRC / "content" / mod["id"] / lesson["file"]).read_text(encoding="utf-8")
            lesson_cache[(mod["id"], i)] = frag
            if mod["id"] == "mod-math-tools":
                for m in re.finditer(r'id="(math-[a-z-]+)"', frag):
                    tool_lessons.setdefault(m.group(1), i)

    # core_words is the teaching text; the true stories set into lessons are counted
    # separately (core_story_words). Both count towards each lesson's minutes.
    totals = {"core_words": 0, "core_story_words": 0, "core_lessons": 0, "optional_lessons": 0, "core_minutes": 0}
    for mod in modules:
        mid = mod["id"]
        lessons_out = []
        parts = []
        core_idx = [i for i, l in enumerate(mod["lessons"], 1) if not l.get("optional")]
        last_core = core_idx[-1] if core_idx else len(mod["lessons"])
        for i, lesson in enumerate(mod["lessons"], 1):
            frag = lesson_cache[(mid, i)]
            woven = weaves.pop(f"{mid}/{lesson['file']}", [])
            if woven:
                frag = weave_facts(frag, woven)
            story = stories.pop(f"{mid}/{lesson['file']}", None)
            if story:
                frag = weave_story(frag, story)
            meta = lesson_meta(mid, frag)
            # "Up next" on the win card previews the lesson with a hand-written line
            # (src/data/previews.json); a lesson's own first sentence is not a preview.
            meta["teaser"] = previews.pop(f"{mid}/{lesson['file']}", "")
            if i > 1 and not meta["teaser"]:
                raise SystemExit(f"no preview for {mid}/{lesson['file']}: add one to src/data/previews.json")
            for t in meta["tools"]:
                t["lesson"] = tool_lessons.get(t["id"], 1)
            lid = f"{mid}/{i}"
            entry = {"n": i, "id": lid, "title": lesson["title"], "optional": bool(lesson.get("optional")),
                     **meta}
            lessons_out.append(entry)
            if mod["kind"] == "core" and not entry["optional"]:
                told = story_words(story) if story else 0
                totals["core_words"] += meta["words"] - told
                totals["core_story_words"] += told
                totals["core_lessons"] += 1
                totals["core_minutes"] += meta["minutes"]
            elif entry["optional"]:
                totals["optional_lessons"] += 1
            body = tidy_repeated_headings(frag, lesson["title"])
            if i == 1 and mid in data["missions"]:
                mission_slot = f'<div class="mission-slot" data-mission="{mid}"></div>'
                # place the mission right after the module header block
                soup = BeautifulSoup(body, "html.parser")
                anchor = soup.select_one(".specimen-header, h1")
                if anchor is not None:
                    if anchor.name == "h1":
                        lede = anchor.find_next_sibling("p", class_="lede")
                        anchor = lede or anchor
                    anchor.insert_after(BeautifulSoup(mission_slot, "html.parser"))
                    body = str(soup)
                else:
                    body = mission_slot + body
                if data["missions"][mid].get("play"):
                    body = body.replace(
                        'class="chart-panel play-first"',
                        'class="chart-panel play-first" data-play-prompt="'
                        + html.escape(data["missions"][mid]["play"], quote=True) + '"', 1)
            if i == last_core and mid in data["missions"]:
                body += f'\n<div class="mission-solve-slot" data-mission="{mid}"></div>'
            parts.append(
                f'<article class="lesson" id="lesson-{mid}-{i}" data-lesson="{lid}" '
                f'data-optional="{str(entry["optional"]).lower()}" hidden>\n'
                f'<div class="lesson-body">\n{body}\n</div>\n</article>')
        classes = " ".join(["module"] + mod.get("classes", []))
        module_html.append(f'<section class="{classes}" data-modid="{mid}" id="{mid}">\n'
                           + "\n".join(parts) + "\n</section>")
        guide_modules.append({k: mod[k] for k in ("id", "label", "group", "kind")}
                             | {"badge": icons.use(mod["badge"]), "lessons": lessons_out})
    if previews:
        raise SystemExit(f"previews for lessons that do not exist: {sorted(previews)}")
    if stories:
        raise SystemExit(f"stories for lessons that do not exist: {sorted(stories)}")
    if weaves:
        raise SystemExit(f"woven facts for lessons that do not exist: {sorted(weaves)}")

    home =(SRC / "content" / "home.html").read_text(encoding="utf-8")
    skills = (SRC / "content" / "skills.html").read_text(encoding="utf-8")
    extras = (SRC / "content" / "_page-extras.html").read_text(encoding="utf-8")

    # ---- sidebar
    nav = ['<nav class="sidebar" id="sidebar" aria-label="Guide navigation">',
           '<div class="sb-brand"><div class="sb-kicker">A learning guide to</div>'
           '<div class="sb-title">Probability Distributions</div></div>',
           '<div class="sb-stats" id="sbStats" aria-live="polite"></div>',
           '<ul class="nav-list" id="navList">',
           '<li><button class="nav-item nav-home" data-target="mod-welcome"><span class="nav-badge">' + icons.use("home") + '</span>'
           '<span class="nav-label">Home</span></button></li>']
    group = None
    for gm in guide_modules:
        if gm["group"] != group:
            group = gm["group"]
            nav.append(f'<li class="nav-section">{html.escape(group)}</li>')
        core = [l for l in gm["lessons"] if not l["optional"]]
        mins = sum(l["minutes"] for l in core)
        meta = (f'{len(gm["lessons"])} lessons · ~{mins} min' if gm["kind"] == "core"
                else (f'{len(gm["lessons"])} topics' if len(gm["lessons"]) > 1 else "Reference"))
        nav.append(
            f'<li class="nav-module" data-module="{gm["id"]}"><button class="nav-item" data-target="{gm["id"]}">'
            f'<span class="nav-badge">{gm["badge"]}</span><span class="nav-label">{html.escape(gm["label"])}'
            f'<span class="nav-meta">{meta}</span></span><span class="nav-check" aria-hidden="true"></span></button>'
            f'<ol class="nav-lessons" data-for="{gm["id"]}"></ol></li>')
    nav.append('<li class="nav-section">You</li>')
    nav.append('<li><button class="nav-item" data-target="mod-skills"><span class="nav-badge">' + icons.use("gauge") + '</span>'
               '<span class="nav-label">Your skills</span></button></li>')
    nav.append("</ul></nav>")

    guide_json = json.dumps({"modules": guide_modules, **data}, ensure_ascii=False)
    guide_json = guide_json.replace("</", "<\\/")
    css = "\n".join((SRC / "styles" / n).read_text(encoding="utf-8") for n in ("guide.css", "engage.css"))
    js_runtime = (SRC / "scripts" / "guide-runtime.js").read_text(encoding="utf-8")
    js_engage = (SRC / "scripts" / "engage.js").read_text(encoding="utf-8")
    for name, code in (("guide-runtime.js", js_runtime), ("engage.js", js_engage)):
        if "</script" in code.lower():
            sys.exit(f"{name} contains a literal </script> and would break the page")

    page = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0" name="viewport"/>
<title>Probability Distributions — A Learning Guide</title>
<style>
{css}
</style>
</head>
<body>
{icons.sprite()}
<button aria-label="Toggle menu" class="nav-toggle" id="navToggle">☰</button>
<div class="app">
{"".join(nav)}
<main class="content" id="content">
<section class="module active wide" data-modid="mod-welcome" id="mod-welcome">
{home}
</section>
{"".join(module_html)}
<section class="module wide" data-modid="mod-skills" id="mod-skills">
{skills}
</section>
</main>
</div>
{extras}
<script id="guide-data" type="application/json">{guide_json}</script>
<script>
{js_runtime}
</script>
<script>
{js_engage}
</script>
</body>
</html>
"""
    out = OUT
    out.write_text(page, encoding="utf-8")
    report = {
        "bytes": out.stat().st_size,
        "modules": len(guide_modules),
        "lessons": sum(len(m["lessons"]) for m in guide_modules),
        **totals,
    }
    (ROOT / "tools" / "build-report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report))


if __name__ == "__main__":
    main()
