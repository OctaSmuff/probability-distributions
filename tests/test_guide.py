"""End-to-end tests for the built guide (index.html at the repository root).

    python tests/test_guide.py            # serves the repository root on a free port and runs everything
    python tests/test_guide.py --only resume,review

Needs: pip install playwright && python -m playwright install chromium
Screenshots go to tests/screenshots/.
"""
import argparse
import re
import functools
import http.server
import json
import socketserver
import sys
import threading
import time
import traceback
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT  # the folder that holds the built index.html
SHOTS = ROOT / "tests" / "screenshots"
STORE = "probability-guide-engage-v1"
LEGACY_STORE = "probability-course-progress-targeted-v2"

RESULTS = []


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    handler = functools.partial(Quiet, directory=str(DIST))
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), handler)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, f"http://127.0.0.1:{httpd.server_address[1]}/index.html"


class Check:
    def __init__(self, name):
        self.name = name
        self.failures = []

    def ok(self, cond, msg):
        if not cond:
            self.failures.append(msg)
        return cond


def open_page(browser, url, viewport=(1366, 860), storage=None, block_cdn=False):
    ctx = browser.new_context(viewport={"width": viewport[0], "height": viewport[1]})
    if block_cdn:
        ctx.route("**/*", lambda r: r.abort() if ("cdnjs" in r.request.url or "googleapis" in r.request.url
                                                    or "gstatic" in r.request.url) else r.continue_())
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
    page.on("crash", lambda: errors.append("the tab crashed"))
    # A dropped connection to the font/maths CDN is the network's problem, not the page's
    # (the offline test covers that case); a missing local file (404) still counts.
    page.on("console", lambda m: errors.append("console: " + m.text)
            if m.type == "error" and "net::ERR_" not in m.text else None)
    if storage is not None:
        page.add_init_script(
            "(() => { if (!sessionStorage.getItem('seeded')) {"
            f" localStorage.setItem('{STORE}', {json.dumps(json.dumps(storage))});"
            " sessionStorage.setItem('seeded','1'); } })();")
    page.goto(url)
    wait_ready(page)
    return ctx, page, errors


def wait_ready(page):
    page.wait_for_function("document.documentElement.dataset.engageReady === 'true'", timeout=60000)


def state(page):
    return page.evaluate("JSON.parse(JSON.stringify(window.__guide.state()))")


def visible_lessons(page):
    return page.evaluate("[...document.querySelectorAll('.module.active > .lesson:not([hidden])')].map(a => a.dataset.lesson)")


def shot(page, name):
    """Save a screenshot for visual review. Playwright waits for web fonts first; if the
    font CDN is slow, skip the picture rather than fail the check it illustrates."""
    SHOTS.mkdir(parents=True, exist_ok=True)
    try:
        page.screenshot(path=str(SHOTS / f"{name}.png"), timeout=20000)
    except Exception as e:  # noqa: BLE001 - only the screenshot is skipped
        print(f"    (screenshot {name} skipped: {str(e).splitlines()[0][:90]})", flush=True)


def date_key(offset_days=0):
    t = time.localtime(time.time() + offset_days * 86400)
    return time.strftime("%Y-%m-%d", t)


# ---------------------------------------------------------------- tests
def t_home_first_visit(browser, url):
    c = Check("home on first visit")
    ctx, page, errors = open_page(browser, url)
    c.ok(page.is_visible("#mod-welcome"), "home section not visible")
    c.ok("start here" in page.inner_text("#homeContinue").lower(), "continue card should say Start here")
    c.ok(page.is_visible(".placement-card"), "placement card missing on first visit")
    c.ok(page.locator(".path-card").count() == 18, f"expected 18 path cards, got {page.locator('.path-card').count()}")
    c.ok(page.locator(".badge").count() == 14, f"expected 14 badges, got {page.locator('.badge').count()}")
    c.ok(page.locator("#homePuzzle .choice").count() >= 2, "daily puzzle options missing")
    words = len(page.inner_text("#mod-welcome").split())
    c.ok(words < 700, f"home page too wordy: {words} words")
    howto = page.evaluate("document.querySelector('.home-howto').innerText.split(/\\s+/).length")
    c.ok(howto <= 170, f"how-it-works text is {howto} words, expected about 150")
    side = page.inner_text("#sidebar")
    c.ok("Not assessed" not in side, "sidebar still shows the wall of 'Not assessed' rows")
    c.ok("0%" in side, "progress ring missing")
    shot(page, "01-home-first-visit")
    c.ok(not errors, "console errors: " + "; ".join(errors[:5]))
    ctx.close()
    return c


def t_lesson_flow(browser, url):
    c = Check("lesson flow, mission, hints, finish, win")
    ctx, page, errors = open_page(browser, url)
    page.click("#continueBtn")
    page.wait_for_timeout(500)
    c.ok(visible_lessons(page) == ["mod-f0/1"], f"expected only lesson mod-f0/1 visible, got {visible_lessons(page)}")
    c.ok(page.is_visible(".lesson-head"), "lesson header missing")
    c.ok(page.is_visible(".mission-card-eg"), "mission card missing in lesson 1")
    c.ok(page.is_visible(".play-banner"), "play-first banner missing")
    # mission guess
    page.click(".mission-card-eg .choice >> nth=1")
    c.ok(state(page)["missions"].get("mod-f0", {}).get("pick") == 1, "mission guess not stored")
    shot(page, "02-lesson1-start-here")
    # count confetti canvases as they are added: each removes itself after 1.9 s,
    # which a slow machine can outlast before the check below runs
    page.evaluate("""() => { window.__confetti = 0; new MutationObserver(ms => ms.forEach(m =>
        m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('eg-confetti')) window.__confetti++; })))
        .observe(document.body, {childList: true}); }""")
    # lesson 2 has a ladder: answer wrong, see hint, retry correct
    page.click(".lf-actions .eg-btn:not(.ghost)")
    page.wait_for_timeout(400)
    c.ok(page.is_visible(".win-card"), "win card not shown after finishing lesson 1")
    c.ok(page.evaluate("window.__confetti") == 1, "confetti did not fire")
    st = state(page)
    c.ok("mod-f0/1" in st["done"], "lesson 1 not recorded as done")
    c.ok(len(st["days"]) == 1, "activity day not recorded")
    shot(page, "03-win-card")
    page.click(".win-actions .eg-btn:not(.ghost)")
    page.wait_for_timeout(400)
    c.ok(visible_lessons(page) == ["mod-f0/2"], f"next lesson should be mod-f0/2, got {visible_lessons(page)}")
    step = page.locator(".lesson:not([hidden]) .toy-step").first
    correct = step.get_attribute("data-correct")
    wrong_btn = step.locator(f".toy-option:not([data-index='{correct}'])").first
    wrong_btn.click()
    page.wait_for_timeout(200)
    hint = step.locator(".eg-hint")
    c.ok(hint.count() == 1, "gentle hint panel not shown after a miss")
    if hint.count():
        c.ok("hint" in hint.inner_text().lower(), "first miss should give a hint")
        c.ok("Recovery check" not in step.inner_text(), "old recovery check (spoils the next question) still shown")
    toy_id = step.get_attribute("data-toy-id")
    c.ok(toy_id in state(page)["reviews"], "missed question not added to review queue")
    shot(page, "04-hint")
    step.locator(".eg-hint .eg-btn").click()
    page.wait_for_timeout(150)
    step.locator(f".toy-option[data-index='{correct}']").click()
    page.wait_for_timeout(200)
    c.ok("done" in (step.get_attribute("class") or ""), "question not marked done after correct retry")
    second = page.locator(".lesson:not([hidden]) .toy-step").nth(1)
    c.ok("locked" not in (second.get_attribute("class") or ""), "next question did not unlock")
    c.ok("1 of" in page.inner_text(".lesson:not([hidden]) .lf-progress"), "footer question progress not updated")
    # three misses reveal the answer
    sc = second.get_attribute("data-correct")
    for k in range(3):
        btns = second.locator(f".toy-option:not([data-index='{sc}'])")
        btns.nth(k % btns.count()).click()
        page.wait_for_timeout(150)
        panel = second.locator(".eg-hint")
        if k < 2:
            panel.locator(".eg-btn").click()
            page.wait_for_timeout(120)
    c.ok("answer" in second.locator(".eg-hint").inner_text().lower(), "third miss should reveal the answer")
    c.ok(not errors, "console errors: " + "; ".join(errors[:5]))
    ctx.close()
    return c


def t_resume(browser, url):
    c = Check("resume where you left off")
    ctx, page, errors = open_page(browser, url)
    page.evaluate("window.__guide.showLesson('mod-binomial', 4)")
    page.wait_for_timeout(600)
    page.evaluate("window.scrollTo(0, document.body.scrollHeight * 0.45)")
    page.wait_for_timeout(900)
    st = state(page)
    anchor = st["scroll"].get("mod-binomial/4")
    c.ok(anchor is not None and anchor > 0, f"scroll anchor not saved ({anchor})")
    page.evaluate("window.__guide.saveNow()")
    page.goto(url.split("#")[0])
    wait_ready(page)
    c.ok(page.is_visible("#mod-welcome"), "reload should land on home")
    txt = page.inner_text("#homeContinue")
    c.ok("continue where you left off" in txt.lower() and "Binomial" in txt, f"continue card wrong: {txt!r}")
    shot(page, "05-home-returning")
    page.click("#continueBtn")
    page.wait_for_timeout(900)
    c.ok(visible_lessons(page) == ["mod-binomial/4"], f"continue opened {visible_lessons(page)}")
    y = page.evaluate("window.scrollY")
    c.ok(y > 300, f"scroll position not restored (scrollY={y})")
    # deep link
    page.goto(url.split("#")[0] + "#mod-gaussian/7")
    wait_ready(page)
    page.wait_for_timeout(500)
    c.ok(visible_lessons(page) == ["mod-gaussian/7"], f"deep link opened {visible_lessons(page)}")
    c.ok(not errors, "console errors: " + "; ".join(errors[:5]))
    ctx.close()
    return c


def t_review_queue(browser, url):
    c = Check("spaced review queue")
    ctx, page, errors = open_page(browser, url)
    ids = page.evaluate("""[...document.querySelectorAll('#mod-f1 .toy-step')].slice(0,3).map(s=>s.dataset.toyId)""")
    numeric = page.evaluate("""(document.querySelector('.toy-step[data-answer]')||{dataset:{}}).dataset.toyId""")
    seed = {"reviews": {i: {"due": 0, "interval": 1, "reason": "missed"} for i in ids + [numeric]},
            "days": [date_key(-1), date_key(-2)]}
    ctx.close()
    ctx, page, errors = open_page(browser, url, storage=seed)
    c.ok("4" in page.inner_text("#homeReviews"), f"home should show 4 due: {page.inner_text('#homeReviews')!r}")
    c.ok("2 days" in page.inner_text("#homeStreak"), f"streak should be 2 days: {page.inner_text('#homeStreak')!r}")
    shot(page, "06-home-reviews-due")
    page.click("#homeReviews .eg-btn")
    page.wait_for_selector(".eg-modal")
    right = 0
    for k in range(4):
        modal = page.locator(".eg-modal")
        if modal.locator(".choice").count():
            # multiple-choice cards: pick the first option (right or wrong, both must give feedback)
            modal.locator(".choice").first.click()
        else:
            ans = page.evaluate(f"document.querySelector('.toy-step[data-toy-id=\"{numeric}\"]').dataset.answer")
            modal.locator("input").fill(str(ans))
            modal.locator(".m-input .eg-btn").click()
            right += 1
        page.wait_for_timeout(150)
        c.ok(modal.locator(".why").count() == 1, f"card {k + 1}: no feedback shown")
        if k == 0:
            shot(page, "07-review-card")
        modal.locator(".m-actions .eg-btn").click()
        page.wait_for_timeout(150)
    c.ok("Review" in page.inner_text(".eg-modal") and "of 4" in page.inner_text(".eg-modal"), "review summary missing")
    st = state(page)
    nrev = st["reviews"][numeric]
    c.ok(nrev["interval"] == 3, f"correct numeric card should move to a 3-day interval, got {nrev['interval']}")
    c.ok(all(r["due"] > time.time() * 1000 for r in st["reviews"].values()), "graded cards still due now")
    c.ok(date_key(0) in st["days"], "review did not count as today's activity")
    page.click(".eg-modal .m-actions .eg-btn")
    c.ok("3 days" in page.inner_text("#homeStreak"), f"streak should now be 3: {page.inner_text('#homeStreak')!r}")
    c.ok(not errors, "console errors: " + "; ".join(errors[:5]))
    ctx.close()
    return c


def t_puzzle_and_placement(browser, url):
    c = Check("daily puzzle and placement check")
    ctx, page, errors = open_page(browser, url)
    # The day's puzzle only uses lessons the learner has done; a new learner gets the
    # puzzles that need the least.
    which = """(() => { const G = JSON.parse(document.getElementById('guide-data').textContent);
        const S = window.__guide.state(); const order = {};
        G.modules.flatMap(m => m.lessons.map(l => l.id)).forEach((id, i) => order[id] = i);
        const all = G.puzzles.concat(Object.entries(G.missions).map(([mod, m]) => {
            const core = G.modules.find(x => x.id === mod).lessons.filter(l => !l.optional);
            return {q: m.hook, needs: core[core.length - 1].id}; }));
        const q = document.querySelector('#homePuzzle .puzzle-q').textContent;
        const p = all.find(x => x.q === q);
        return {needs: p && p.needs, done: !!(p && (S.done[p.needs] || S.placed[p.needs])),
                earliest: !!p && order[p.needs] === Math.min(...all.map(x => order[x.needs]))}; })()"""
    fresh = page.evaluate(which)
    c.ok(fresh["earliest"], f"a new learner's puzzle should need the least, got one needing {fresh['needs']}")
    page.click("#homePuzzle .choice >> nth=0")
    page.wait_for_timeout(200)
    c.ok(page.locator("#homePuzzle .why").count() == 1, "puzzle explanation not shown")
    c.ok(page.locator("#homePuzzle .choice[disabled]").count() >= 2, "puzzle can be answered twice")
    page.reload()
    wait_ready(page)
    c.ok(page.locator("#homePuzzle .why").count() == 1, "puzzle answer not kept after reload")
    page.click(".placement-card .eg-btn")
    answers = page.evaluate("JSON.parse(document.getElementById('guide-data').textContent).placement.questions.map(q=>q.answer)")
    for a in answers:
        page.locator(".eg-modal .choice").nth(a).click()
        page.locator(".eg-modal .m-actions .eg-btn").click()
    c.ok("skip ahead" in page.inner_text(".eg-modal"), "passing placement should offer to skip ahead")
    shot(page, "08-placement-pass")
    page.click(".eg-modal .m-actions .eg-btn")
    page.wait_for_timeout(600)
    c.ok(visible_lessons(page) == ["mod-bernoulli/1"], f"after placement should open Bernoulli 1, got {visible_lessons(page)}")
    st = state(page)
    c.ok(len(st["placed"]) > 30, f"foundation lessons not marked tested out ({len(st['placed'])})")
    page.evaluate("(() => { window.__guide.state().puzzle = {}; window.__guide.saveNow(); })()")
    page.goto(url.split("#")[0] + "#home")
    page.reload()
    wait_ready(page)
    placed = page.evaluate(which)
    c.ok(placed["done"], f"after placement the puzzle should use a finished lesson, got one needing {placed['needs']}")
    c.ok(not errors, "console errors: " + "; ".join(errors[:5]))
    ctx.close()
    return c


def t_module_complete(browser, url):
    c = Check("module completion, badge and mission reveal")
    ctx, page, errors = open_page(browser, url)
    page.evaluate("window.__guide.showLesson('mod-f0', 1)")
    page.click(".mission-card-eg .choice >> nth=0")
    lessons = page.evaluate("JSON.parse(document.getElementById('guide-data').textContent).modules.find(m=>m.id==='mod-f0').lessons.length")
    for n in range(1, lessons):
        page.evaluate(f"window.__guide.showLesson('mod-f0', {n})")
        page.evaluate(f"window.__guide.finishLesson('mod-f0', {n})")
    page.evaluate(f"window.__guide.showLesson('mod-f0', {lessons})")
    page.wait_for_timeout(300)
    solve = page.locator(".lesson:not([hidden]) .mission-solve")
    c.ok(solve.count() == 1, "mission check missing from the last core lesson")
    solve.locator(".eg-btn").click()
    page.wait_for_timeout(200)
    c.ok("right" in solve.inner_text().lower(), "mission reveal should confirm the correct guess")
    page.click(".lesson:not([hidden]) .lf-actions .eg-btn:not(.ghost)")
    page.wait_for_timeout(300)
    win = page.inner_text(".lesson:not([hidden]) .win-card")
    c.ok("module complete" in win.lower(), "module-complete win not shown")
    c.ok("next module unlocked" in win.lower(), "next-module cliffhanger missing")
    shot(page, "09-module-complete")
    st = state(page)
    c.ok("mod-f0" in st["badges"], "badge not awarded")
    page.evaluate("window.showModule('mod-welcome')")
    c.ok(page.locator(".badge.earned").count() == 1, "earned badge not on home shelf")
    c.ok(page.locator(".nav-module.complete").count() == 1, "sidebar does not mark the module complete")
    c.ok(not errors, "console errors: " + "; ".join(errors[:5]))
    ctx.close()
    return c


def t_toolkit_detour(browser, url):
    c = Check("maths toolkit chips and return")
    ctx, page, errors = open_page(browser, url)
    target = page.evaluate("""(() => { const G = JSON.parse(document.getElementById('guide-data').textContent);
        for (const m of G.modules) for (const l of m.lessons) if (l.tools && l.tools.length && m.kind==='core') return [m.id, l.n, l.tools[0].id];
        return null; })()""")
    c.ok(target is not None, "no lesson has toolkit chips")
    if target:
        page.evaluate(f"window.__guide.showLesson('{target[0]}', {target[1]})")
        page.click(".lesson:not([hidden]) .tool-chip >> nth=0")
        page.wait_for_timeout(400)
        vis = visible_lessons(page)
        c.ok(vis and vis[0].startswith("mod-math-tools/"), f"chip did not open the toolkit ({vis})")
        c.ok(page.locator(f"#{target[2]}").is_visible(), "chip did not open the right tool section")
        c.ok(page.is_visible(".return-bar"), "return bar missing")
        shot(page, "10-toolkit-detour")
        page.click(".return-bar button")
        page.wait_for_timeout(400)
        c.ok(visible_lessons(page) == [f"{target[0]}/{target[1]}"], f"return went to {visible_lessons(page)}")
    c.ok(not errors, "console errors: " + "; ".join(errors[:5]))
    ctx.close()
    return c


def t_skills_and_scoring(browser, url):
    c = Check("skills page never shows 0% after one miss")
    ctx, page, errors = open_page(browser, url)
    page.evaluate("window.__guide.showLesson('mod-f0', 2)")
    step = page.locator(".lesson:not([hidden]) .toy-step").first
    correct = step.get_attribute("data-correct")
    step.locator(f".toy-option:not([data-index='{correct}'])").first.click()
    page.evaluate("window.showModule('mod-skills')")
    page.wait_for_timeout(300)
    head = page.inner_text("#masteryValue")
    c.ok("0%" not in head and "Building" in head, f"headline after one miss: {head!r}")
    dash = page.inner_text("#dashboardCourseMastery")
    c.ok("0%" != dash.strip(), f"dashboard headline shows {dash!r}")
    c.ok(page.locator("[data-master-topic]").count() >= 21, "skill cards missing on skills page")
    c.ok("streak" not in page.inner_text(".skills-legacy-hud").lower(), "skills page still has a second, different 'streak'")
    c.ok("stops explored" not in page.inner_text("#mod-skills"), "old module-visit progress bar still on the skills page")
    shot(page, "11-skills")
    c.ok(not errors, "console errors: " + "; ".join(errors[:5]))
    ctx.close()
    return c


def t_game(browser, url):
    c = Check("name-that-distribution game")
    ctx, page, errors = open_page(browser, url)
    n = page.evaluate("JSON.parse(document.getElementById('guide-data').textContent).modules.find(m=>m.id==='mod-together').lessons.length")
    page.evaluate(f"window.__guide.showLesson('mod-together', {n})")
    page.click(".match-game .eg-btn")
    answers = page.evaluate("JSON.parse(document.getElementById('guide-data').textContent).game.rounds.map(r=>r.answer)")
    for a in answers:
        page.locator(".match-game .choice", has_text=a).first.click()
        page.locator(".match-game .eg-btn.small").click()
    c.ok("8 / 8" in page.inner_text(".match-game"), f"perfect game not scored 8/8: {page.inner_text('.match-game')[:80]!r}")
    c.ok(state(page)["game"]["best"] == 8, "best score not saved")
    shot(page, "12-game")
    c.ok(not errors, "console errors: " + "; ".join(errors[:5]))
    ctx.close()
    return c


def t_every_lesson(browser, url):
    c = Check("every lesson renders without errors")
    ctx, page, errors = open_page(browser, url)
    # Typesetting is part of what is being checked, so wait for KaTeX before sweeping.
    page.wait_for_function("window.__katexReady === true", timeout=90000)
    mods = page.evaluate("JSON.parse(document.getElementById('guide-data').textContent).modules.map(m=>[m.id,m.lessons.length])")
    problems = []
    for mid, count in mods:
        for n in range(1, count + 1):
            page.evaluate(f"window.__guide.showLesson('{mid}', {n})")
            info = page.evaluate("""(() => {
              const vis = [...document.querySelectorAll('.module.active > .lesson:not([hidden])')];
              const a = vis[0];
              const canv = a ? [...a.querySelectorAll('canvas')].filter(cv => !cv.closest('details') && cv.offsetParent) : [];
              const zero = canv.filter(cv => cv.getBoundingClientRect().width < 10).map(cv => cv.id || cv.className);
              const words = a ? a.querySelector('.lesson-body').innerText.split(/\\s+/).length : 0;
              const typeset = a ? a.dataset.mathRenderedV33 === 'true' : false;
              return {count: vis.length, zero, words, typeset, head: !!(a && a.querySelector('.lesson-head'))};
            })()""")
            if info["count"] != 1 or not info["head"]:
                problems.append(f"{mid}/{n}: visible={info['count']} head={info['head']}")
            if info["zero"]:
                problems.append(f"{mid}/{n}: zero-width canvases {info['zero']}")
            if not info["typeset"]:
                problems.append(f"{mid}/{n}: maths not typeset")
            if info["words"] < 40:
                problems.append(f"{mid}/{n}: only {info['words']} words")
        print(f"    all-lessons: {mid} ({count}) checked, {len(problems)} problems so far", flush=True)
    page.wait_for_timeout(600)
    # maths must be typeset: no raw LaTeX commands left in the visible text
    for mid in ("mod-f0", "mod-binomial", "mod-gaussian"):
        page.evaluate(f"window.__guide.showLesson('{mid}', 3)")
        page.wait_for_timeout(1200)
        raw = page.evaluate(r"""(() => { const t = document.querySelector('.module.active > .lesson:not([hidden]) .lesson-body').innerText;
            const m = t.match(/\$[^$\n]{0,40}\\[a-zA-Z]+/); return m ? m[0] : null; })()""")
        c.ok(raw is None, f"{mid}/3 shows raw LaTeX: {raw!r}")
    c.ok(not problems, "; ".join(problems[:12]))
    c.ok(not errors, "console errors: " + "; ".join(errors[:8]))
    ctx.close()
    return c


def t_widgets_still_work(browser, url):
    c = Check("original interactives still work after moving")
    ctx, page, errors = open_page(browser, url)
    page.evaluate("window.__guide.showLesson('mod-f1', 1)")
    page.wait_for_timeout(300)
    before = page.inner_text("#lln-n")
    page.click("#lln-flip25")
    page.wait_for_timeout(200)
    c.ok(page.inner_text("#lln-n") != before, "LLN flip button did nothing")
    page.evaluate("window.__guide.showLesson('mod-gaussian', 1)")
    page.wait_for_timeout(300)
    c.ok(page.is_visible("#chart-galton"), "Galton board not in Gaussian's first lesson")
    page.click("#galton-drop20")
    page.wait_for_function("(document.getElementById('galton-count').textContent.trim() || '0') !== '0'"
                           " || (document.getElementById('galton-active').textContent.trim() || '0') !== '0'", timeout=8000)
    c.ok(True, "")
    shot(page, "13-galton-play-first")
    page.evaluate("window.__guide.showLesson('mod-f4', 1)")
    page.wait_for_timeout(300)
    c.ok(page.is_visible("#chart-bayescalc"), "Bayes calculator not in conditioning's first lesson")
    # A later lesson that uses the module's demo shows the live demo in place (moved,
    # not copied), keeping its state; lesson 1 gets it back.
    pointer = page.evaluate("document.querySelectorAll('#mod-f1 .moved-widget').length")
    c.ok(pointer == 1, f"expected one demo pointer in mod-f1, got {pointer}")
    c.ok(page.locator("#mod-f1 .goto-lesson, #mod-f1 .moved-widget button").count() == 0, "pointer still sends the learner to lesson 1")
    page.evaluate("window.__guide.showLesson('mod-f1', 1)")
    page.wait_for_timeout(200)
    panel_id = page.evaluate("document.querySelector('#mod-f1 .chart-panel.play-first').id || ''")
    page.evaluate("document.querySelector('#mod-f1 .chart-panel.play-first').dataset.probe = 'same-node'")
    host = page.evaluate("Number(document.querySelector('#mod-f1 .moved-widget').closest('.lesson').dataset.lesson.split('/')[1])")
    page.evaluate(f"window.__guide.showLesson('mod-f1', {host})")
    page.wait_for_timeout(400)
    vis = page.locator(f"#lesson-mod-f1-{host} .chart-panel.play-first")
    c.ok(vis.count() == 1 and vis.is_visible(), "demo not shown in the lesson that uses it")
    c.ok(visible_lessons(page) == [f"mod-f1/{host}"], f"learner was moved to {visible_lessons(page)}")
    c.ok(page.evaluate(f"document.querySelector('#lesson-mod-f1-{host} .chart-panel.play-first').dataset.probe") == "same-node",
         "demo was copied instead of moved (its state would be lost)")
    c.ok(page.evaluate("document.querySelectorAll('#mod-f1 .chart-panel.play-first').length") == 1, "demo duplicated")
    c.ok(not page.is_visible(f"#lesson-mod-f1-{host} .play-banner"), "'Play first' banner shown outside lesson 1")
    c.ok(page.evaluate(f"document.querySelector('#lesson-mod-f1-{host} .moved-widget').nextElementSibling.classList.contains('play-first')"),
         "demo not placed right after its caption")
    shot(page, "19-demo-in-place")
    page.evaluate("window.__guide.showLesson('mod-f1', 1)")
    page.wait_for_timeout(300)
    c.ok(page.locator("#lesson-mod-f1-1 .chart-panel.play-first").count() == 1, "demo did not return to lesson 1")
    c.ok(page.is_visible("#lesson-mod-f1-1 .play-banner"), "'Play first' banner missing back in lesson 1")
    c.ok(not errors, "console errors: " + "; ".join(errors[:5]))
    ctx.close()
    return c


def t_content_cleanups(browser, url):
    c = Check("content clean-ups")
    html = (DIST / "index.html").read_text(encoding="utf-8")
    body = html[html.index("<body"):html.index('<script id="guide-data"')]
    for phrase in ["Toy-problem count scales", "Expert Mastery Edition", "Practice ladders now appear",
                   "Second pass.", "The formula is built up step by step earlier", "How this lesson opens.",
                   "Then try the three questions below them", "data-final-pedagogical-rebuild",
                   "Prerequisite teaching for", "be interpreted here?", "represent in this formula?",
                   "local evidence", "Toy-problem ladder", "used to sit here"]:
        c.ok(phrase not in body, f"still contains {phrase!r}")
    ctx, page, errors = open_page(browser, url)
    bad_aria = page.evaluate("[...document.querySelectorAll('[aria-label]')].map(e=>e.getAttribute('aria-label')).filter(a=>a.includes('$')||a.includes('\\\\'))")
    c.ok(not bad_aria, f"aria-labels with raw LaTeX: {bad_aria[:3]}")
    recaps = page.evaluate("[...document.querySelectorAll('details.recap')].filter(d=>d.open).length")
    c.ok(recaps == 0, f"{recaps} recaps open by default")
    c.ok(page.locator("details.recap").count() >= 140, f"recaps missing ({page.locator('details.recap').count()})")
    extra = page.evaluate("""(() => { const d = document.querySelector('details.more-practice');
        const lad = d.closest('.toy-ladder'); return [d.querySelectorAll('.toy-step').length, lad.querySelectorAll(':scope > .toy-step').length]; })()""")
    c.ok(extra[0] >= 1 and extra[1] == 3, f"more-practice fold wrong: {extra}")
    page.evaluate("window.__guide.showLesson('mod-f0', 1)")  # typesets the lesson's maths
    page.wait_for_timeout(300)
    omega = page.evaluate("document.querySelector('#lesson-mod-f0-1').innerText")
    c.ok("S = {1" not in omega and "Ω" in omega, "f0 opener should use Ω, not S")
    # The guide is modules of lessons now; nothing should point at the old page's
    # "chapters", numbered sections, or an interactive that was never there.
    for stale in ["this chapter", "next chapter", "earlier chapters", "from Section 9", "By the end of this section",
                  "The interactive below lets you change two shares", "numerical KL example below",
                  "How to read this chapter", "\u00a71\u20139"]:
        c.ok(stale not in body, f"stale cross-reference {stale!r}")
    rungs = page.evaluate("""[...document.querySelectorAll('.toy-step .toy-rung')].map(r =>
        r.textContent + getComputedStyle(r, '::after').content).filter(t => (t.match(/work it out/gi) || []).length > 1).length""")
    c.ok(rungs == 0, f"{rungs} question labels say 'work it out' twice")
    reps = page.evaluate("""(() => { const T = {}; JSON.parse(document.getElementById('guide-data').textContent).modules
        .forEach(m => m.lessons.forEach((l, i) => { T[m.id + '/' + (i + 1)] = l.title; }));
        return [...document.querySelectorAll('article.lesson')].map(a => {
        const title = T[a.dataset.lesson];
        const first = a.querySelector('.lesson-body').querySelector('h1, h2, h3');
        const hs = [...a.querySelectorAll('.lesson-body h2, .lesson-body h3, .lesson-body h4')]
            .filter(h => h !== first).map(h => h.textContent.replace(/\\s+/g, ' ').trim());
        const dup = hs.filter((h, i) => hs.indexOf(h) !== i);
        return (dup.length || hs.includes(title)) ? a.dataset.lesson + ': ' + (dup[0] || title) : null; }).filter(Boolean); })()""")
    c.ok(not reps, f"headings repeated inside a lesson: {reps[:4]}")
    # True stories sit in the lesson's own flow (top level of the lesson body, not inside
    # a recap or practice box), each in the lesson it was written for, each followed by
    # the paragraph that ties it back to the lesson.
    files = {f"{m['id']}/{l['file']}": f"{m['id']}/{i}" for m in json.loads((ROOT / "src" / "modules.json")
             .read_text(encoding="utf-8")) for i, l in enumerate(m["lessons"], 1)}
    want = {files[s["lesson"]]: s["title"] for s in json.loads((ROOT / "src" / "data" / "stories.json").read_text(encoding="utf-8"))}
    got = page.evaluate("""[...document.querySelectorAll('.lesson-story')].map(s => ({
        lesson: s.closest('article.lesson').dataset.lesson,
        title: s.querySelector('.ls-title').textContent,
        top: s.parentElement.classList.contains('lesson-body') || s.parentElement.classList.contains('lb-section'),
        nested: !!s.closest('details, .toy-ladder, .recap'),
        turn: !!(s.nextElementSibling && s.nextElementSibling.matches('p.ls-turn')),
        lead: s.previousElementSibling ? s.previousElementSibling.textContent.trim().slice(-1) : '',
        source: (s.querySelector('.ls-source') || {}).textContent || '',
        escaped: (s.textContent + s.nextElementSibling.textContent).includes('\\\\$') }))""")
    c.ok(not any(g["escaped"] for g in got), "a story shows a backslash before a dollar sign")
    # A sentence ending in a colon introduces what follows it; a story must not cut in.
    c.ok(not [g for g in got if g["lead"] == ":"],
         f"stories cut in after a colon: {[g['title'] for g in got if g['lead'] == ':']}")
    c.ok(len(got) == len(want), f"expected {len(want)} stories, found {len(got)}")
    c.ok({g["lesson"]: g["title"] for g in got} == want, "a story is missing or in the wrong lesson")
    c.ok(all(not g["nested"] and g["turn"] and g["source"].startswith("Source: ") for g in got),
         "stories must sit in the lesson flow with a source line and a tie-back paragraph: "
         + str([g["title"] for g in got if g["nested"] or not g["turn"] or not g["source"].startswith("Source: ")][:3]))
    # Spread is taught in "Mean, variance & spread"; nothing before it may lean on a
    # standard deviation, a square root or the 68% rule.
    early = page.evaluate("""(() => { const out = []; let before = true;
        for (const a of document.querySelectorAll('article.lesson')) {
            if (a.dataset.lesson.startsWith('mod-f3/')) break;
            const t = a.textContent;
            if (/standard deviation|\\\\sqrt|√|68\\s?%/i.test(t)) out.push(a.dataset.lesson); }
        return out; })()""")
    c.ok(not early, f"lessons before the spread module use spread or square roots: {early}")
    # Teach before use: no lesson names a distribution or technique before the module
    # that teaches it ("the Gaussian module" as a signpost is allowed). True stories,
    # woven facts and spaced-recall cards are left out: they quote history or past lessons.
    untaught = page.evaluate("""(() => {
        const rules = [[/\\bBinomial\\b/, 'mod-binomial/'],
            [/\\bMultinomial\\b|\\bCategorical\\b/, 'mod-multinomial/'],
            [/\\bDirichlet\\b|\\bsimplex\\b/, 'mod-dirichlet/'],
            [/\\bBeta\\s*(distribution|prior|posterior|\\()/, 'mod-beta/'],
            [/\\bGaussian\\b(?! module)|Central Limit|z-score/, 'mod-gaussian/'],
            [/\\bMLE\\b|maximum[- ]likelihood/i, 'mod-bernoulli/'],
            [/\\bcovarian/i, 'mod-multinomial/']];
        const arts = [...document.querySelectorAll('article.lesson')], out = [];
        for (const [rx, mod] of rules) {
            for (const a of arts) {
                if (a.dataset.lesson.startsWith(mod)) break;
                const b = a.cloneNode(true);
                b.querySelectorAll('.lesson-story, .ls-turn, .woven, .anki-review').forEach(x => x.remove());
                const m = b.textContent.match(rx);
                if (m) out.push(a.dataset.lesson + ': ' + m[0]); } }
        return out; })()""")
    c.ok(not untaught, f"lessons name something before it is taught: {untaught[:8]}")
    # Short facts woven into lesson prose: each sits inside an ordinary paragraph or list
    # item of the lesson it was written for, never in practice, worked examples or recaps.
    weaves = json.loads((ROOT / "src" / "data" / "weaves.json").read_text(encoding="utf-8"))
    want_w = sorted(files[w["lesson"]] for w in weaves)
    got_w = page.evaluate("""[...document.querySelectorAll('.woven')].map(s => ({
        lesson: s.closest('article.lesson').dataset.lesson,
        inProse: s.parentElement.matches('p, li'),
        nested: !!s.closest('details, .toy-ladder, .fx-set, .intuition-check, .mission-card, .notation-decoder'),
        escaped: s.textContent.includes('\\\\$') }))""")
    c.ok(sorted(g["lesson"] for g in got_w) == want_w, f"woven facts misplaced: expected {len(want_w)}, found {len(got_w)}")
    c.ok(all(g["inProse"] and not g["nested"] and not g["escaped"] for g in got_w),
         "a woven fact is outside lesson prose or shows an escaped dollar")
    rewritten = page.evaluate("document.querySelectorAll('[data-rewritten=\"notation\"]').length")
    c.ok(rewritten == 47, f"expected 47 rewritten notation questions, got {rewritten}")
    opt = page.evaluate("document.querySelectorAll('.lesson[data-optional=\"true\"]').length")
    c.ok(opt >= 20, f"expected 20+ optional lessons, got {opt}")
    c.ok(not errors, "console errors: " + "; ".join(errors[:5]))
    ctx.close()
    return c


def t_mobile(browser, url):
    c = Check("mobile layout")
    ctx, page, errors = open_page(browser, url, viewport=(375, 812))
    ow = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    c.ok(ow <= 1, f"home overflows horizontally by {ow}px")
    shot(page, "14-mobile-home")
    page.click("#navToggle")
    page.wait_for_timeout(350)
    c.ok(page.evaluate("document.getElementById('sidebar').classList.contains('open')"), "menu does not open")
    page.click(".nav-module[data-module='mod-binomial'] .nav-item")
    page.wait_for_timeout(500)
    c.ok(not page.evaluate("document.getElementById('sidebar').classList.contains('open')"), "menu stays open after navigating")
    c.ok(visible_lessons(page) == ["mod-binomial/1"], f"nav opened {visible_lessons(page)}")
    ow = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    c.ok(ow <= 1, f"lesson overflows horizontally by {ow}px")
    shot(page, "15-mobile-lesson")
    c.ok(not errors, "console errors: " + "; ".join(errors[:5]))
    ctx.close()
    return c


def t_offline(browser, url):
    c = Check("works without CDN (offline maths fallback)")
    ctx, page, errors = open_page(browser, url, block_cdn=True)
    page.click("#continueBtn")
    page.wait_for_timeout(500)
    c.ok(visible_lessons(page) == ["mod-f0/1"], "lesson did not open offline")
    page.click(".lf-actions .eg-btn:not(.ghost)")
    c.ok(page.is_visible(".win-card"), "win card missing offline")
    real = [e for e in errors if "net::ERR" not in e and "Failed to load resource" not in e]
    c.ok(not real, "errors offline: " + "; ".join(real[:5]))
    ctx.close()
    return c


def guide_data(page):
    return page.evaluate("JSON.parse(document.getElementById('guide-data').textContent)")


def t_recommendations(browser, url):
    """One check per review recommendation (A-G) not already covered by the groups above."""
    c = Check("review recommendations A-G")
    from bs4 import BeautifulSoup
    html = (DIST / "index.html").read_text(encoding="utf-8")
    ctx, page, errors = open_page(browser, url)
    G = guide_data(page)
    core_mods = [m for m in G["modules"] if m["kind"] == "core"]

    # A. Review ladder: 1 -> 3 -> 7 -> 16 -> 35 days, then the card retires.
    tid = page.evaluate("document.querySelector('#mod-f1 .toy-step[data-correct]').dataset.toyId")
    gaps = []
    for _ in range(5):
        page.evaluate(f"(() => {{ const r = window.__guide.state().reviews; r['{tid}'] = Object.assign(r['{tid}'] || {{interval: 1}}, {{due: 0}}); }})()")
        page.evaluate("window.__guide.startReview()")
        opt = page.evaluate(f"document.querySelector('.toy-step[data-toy-id=\"{tid}\"]').dataset.correct")
        html_ok = page.evaluate(f"document.querySelector('.toy-step[data-toy-id=\"{tid}\"] .toy-option[data-index=\"{opt}\"]').innerHTML")
        idx = page.evaluate("(h) => [...document.querySelectorAll('.eg-modal .choice')].findIndex(b => b.innerHTML === h)", html_ok)
        page.locator(".eg-modal .choice").nth(idx).click()
        r = state(page)["reviews"].get(tid)
        gaps.append(r["interval"] if r else "retired")
        page.click(".eg-modal .m-close")
    c.ok(gaps == [3, 7, 16, 35, "retired"], f"review ladder went {gaps}, expected [3, 7, 16, 35, 'retired']")

    # A. A missed day resets the streak; today's activity starts it again.
    page.evaluate(f"(() => {{ window.__guide.state().days = ['{date_key(-2)}', '{date_key(-3)}']; }})()")
    page.evaluate("window.showModule('mod-welcome')")
    c.ok("0 days" in page.inner_text("#homeStreak"), f"streak should reset after a missed day: {page.inner_text('#homeStreak')!r}")

    # B. Short lessons: every core lesson is 12 minutes or less, and none is empty.
    long = [(m["id"], l["n"], l["minutes"]) for m in core_mods for l in m["lessons"] if not l["optional"] and l["minutes"] > 12]
    c.ok(not long, f"core lessons over 12 minutes: {long}")
    # B. Cliffhanger: finishing a lesson shows a teaser for the next one.
    page.evaluate("window.__guide.showLesson('mod-binomial', 2)")
    page.evaluate("window.__guide.finishLesson('mod-binomial', 2)")
    nxt = G["modules"][[m["id"] for m in G["modules"]].index("mod-binomial")]["lessons"][2]
    c.ok(nxt["title"] in page.inner_text(".module.active > .lesson:not([hidden]) .win-next"), "win card does not preview the next lesson")
    c.ok(nxt["teaser"] and nxt["teaser"][:40] in page.inner_text(".module.active > .lesson:not([hidden]) .win-next"),
         "win card does not show the next lesson's preview")
    # Each preview is written for the card, not lifted from the lesson's own text.
    lesson_soup = BeautifulSoup(html, "lxml")
    copied, missing = [], []
    for m in G["modules"]:
        for l in m["lessons"][1:]:
            if not l["teaser"]:
                missing.append(l["id"])
                continue
            el_ = lesson_soup.select_one(f"#lesson-{m['id']}-{l['n']}")
            body = re.sub(r"\s+", " ", el_.get_text()) if el_ else ""
            if re.sub(r"\s+", " ", l["teaser"])[:60] in body:
                copied.append(l["id"])
    c.ok(not missing, f"lessons with no 'Up next' preview: {missing[:5]}")
    c.ok(not copied, f"'Up next' previews copied from the lesson text: {copied[:5]}")
    # E. Going deeper is offered but optional.
    target = next(((m["id"], l["n"]) for m in core_mods for l in m["lessons"][:-1]
                   if not l["optional"] and m["lessons"][l["n"]]["optional"]
                   and any(not x["optional"] for x in m["lessons"][l["n"]:])), None)
    c.ok(target is not None, "no core lesson is followed by an optional one")
    if target:
        page.evaluate(f"window.__guide.showLesson('{target[0]}', {target[1]})")
        page.evaluate(f"window.__guide.finishLesson('{target[0]}', {target[1]})")
        c.ok("Or go deeper" in page.inner_text(".module.active > .lesson:not([hidden]) .win-card"), f"{target}: no 'go deeper' offer")
        page.evaluate(f"window.__guide.showLesson('{target[0]}', {target[1] + 1})")
        c.ok("optional" in page.inner_text(".module.active > .lesson:not([hidden]) .lesson-head").lower(), "optional lesson not labelled")
        c.ok(page.locator(".module.active > .lesson:not([hidden]) .lf-actions .eg-btn").last.inner_text().startswith("Finish"),
             "optional lesson has no finish button")
    opt_ids = {l["id"] for m in core_mods for l in m["lessons"] if l["optional"]}
    core_ids = {l["id"] for m in core_mods for l in m["lessons"] if not l["optional"]}
    c.ok(opt_ids and not (opt_ids & core_ids), "optional and core lessons overlap")

    # C. Every core module opens with a mission (with a 'where this matters' line) and resolves it in its last core lesson.
    soup = BeautifulSoup(html, "lxml")
    for m in core_mods:
        mission = G["missions"].get(m["id"])
        c.ok(mission and mission.get("where"), f"{m['id']}: mission or 'where this matters' line missing")
        first = soup.select_one(f"#lesson-{m['id']}-1")
        c.ok(first is not None and first.select_one(f".mission-slot[data-mission='{m['id']}']") is not None, f"{m['id']}: no mission in lesson 1")
        last_core = max(l["n"] for l in m["lessons"] if not l["optional"])
        last = soup.select_one(f"#lesson-{m['id']}-{last_core}")
        c.ok(last is not None and last.select_one(".mission-solve-slot") is not None, f"{m['id']}: no mission check in the last core lesson")
    # The correct option is not given away by its position.
    firsts, threes = 0, 0
    for st in soup.select(".toy-step[data-correct]"):
        idx = [o.get("data-index") for o in st.select(".toy-option")]
        c.ok(idx.count(st["data-correct"]) == 1, f"toy {st.get('data-toy-id')} lost its answer option")
        if len(idx) == 3:
            threes += 1
            firsts += idx.index(st["data-correct"]) == 0
    c.ok(threes > 100 and firsts / threes < 0.42, f"correct answer is first in {firsts}/{threes} three-option questions")
    plays = len(soup.select(".chart-panel.play-first[data-play-prompt]"))
    c.ok(plays >= 10, f"only {plays} play-first panels")

    # D. Hints: first miss gives the general rule, second the worked example, third the answer.
    page.evaluate("window.__guide.showLesson('mod-f0', 2)")
    step = page.locator(".module.active > .lesson:not([hidden]) .toy-step").first
    rule = step.get_attribute("data-v10-rule")
    example = step.get_attribute("data-v10-example")
    cor = step.get_attribute("data-correct")
    wrongs = step.locator(f".toy-option:not([data-index='{cor}'])")
    wrongs.nth(0).click()
    c.ok(step.locator(".eg-hint .h-body").inner_text().strip() == rule.strip(), "first hint is not the rule")
    step.locator(".eg-hint .eg-btn").click()
    wrongs.nth(1).click()
    c.ok(step.locator(".eg-hint .h-body").inner_text().startswith(example.strip()[:40]), "second hint is not the worked example")
    # D. Celebrations: the home shelf has a badge per core module.
    page.evaluate("window.showModule('mod-welcome')")
    c.ok(page.locator("#homeBadges .badge").count() == len(core_mods), "badge shelf does not match core modules")

    # E. Teach once: no substantial paragraph appears in two core lessons.
    seen, dups = {}, []
    for art in soup.select("article.lesson:not([data-optional='true'])"):
        mod = art["data-lesson"].split("/")[0]
        if mod not in {m["id"] for m in core_mods}:
            continue
        for p in art.select(".lesson-body p"):
            if p.find_parent(["details"]) or p.find_parent(class_=["toy-ladder", "chart-panel", "concept-lab"]):
                continue
            t = " ".join(p.get_text(" ", strip=True).split())
            if len(t.split()) < 25:
                continue
            if t in seen and seen[t] != art["data-lesson"]:
                dups.append((seen[t], art["data-lesson"], t[:60]))
            seen.setdefault(t, art["data-lesson"])
    c.ok(not dups, f"{len(dups)} paragraphs taught twice, e.g. {dups[:3]}")

    # F. Rough edges: recaps never open a lesson (they follow what they summarise).
    early = [a["data-lesson"] for a in soup.select("article.lesson")
             if (lambda kids: kids and kids[0].name == "details" and "recap" in kids[0].get("class", []))(
                 [k for k in a.select_one(".lesson-body").children if getattr(k, "name", None)])]
    c.ok(not early, f"lessons that open with a recap: {early[:5]}")
    howto = soup.select_one(".home-howto").get_text(" ", strip=True)
    c.ok("07" not in howto and "01" not in howto, "home tips still carry broken numbering")

    # G. One stylesheet, the runtime and engagement scripts plus the course data, all inline.
    c.ok(len(soup.find_all("style")) == 1, f"{len(soup.find_all('style'))} style elements, expected 1")
    scripts = soup.find_all("script")
    c.ok(len(scripts) == 3 and scripts[0].get("id") == "guide-data", f"unexpected scripts: {[s.get('id') for s in scripts]}")
    report = json.loads((ROOT / "tools" / "build-report.json").read_text(encoding="utf-8"))
    # The teaching text stays at least 40% shorter than the original ~152k words; the true
    # stories asked for on top of it are counted on their own line.
    c.ok(report["core_words"] <= 0.6 * 152000, f"core teaching text is {report['core_words']} words, expected at least 40% fewer than ~152k")
    c.ok(0 < report["core_story_words"] < report["core_words"] / 3,
         f"story words ({report['core_story_words']}) should be reported and stay well below the teaching text")
    c.ok(not errors, "console errors: " + "; ".join(errors[:5]))
    ctx.close()

    # G. Finish line: completing the last core lesson finishes the course.
    seed_done = {l["id"]: date_key(0) for m in core_mods for l in m["lessons"] if not l["optional"]}
    last_mod = core_mods[-1]
    last_n = max(l["n"] for l in last_mod["lessons"] if not l["optional"])
    seed_done.pop(f"{last_mod['id']}/{last_n}")
    ctx, page, errors = open_page(browser, url, storage={"done": seed_done})
    c.ok("99%" in page.inner_text("#sbStats") or "100%" not in page.inner_text("#sbStats"), "progress ring wrong before the last lesson")
    page.evaluate(f"window.__guide.showLesson('{last_mod['id']}', {last_n})")
    page.click(".module.active > .lesson:not([hidden]) .lf-actions .eg-btn:not(.ghost)")
    win = page.inner_text(".module.active > .lesson:not([hidden]) .win-card")
    c.ok("whole core path is complete" in win.lower(), f"final win card: {win[:120]!r}")
    page.evaluate("window.showModule('mod-welcome')")
    c.ok("core path complete" in page.inner_text("#homeContinue").lower(), "home does not show the finish line")
    c.ok("100%" in page.inner_text("#sbStats"), "progress ring not at 100% after finishing")
    c.ok(page.locator("#homeBadges .badge.earned").count() >= 1, "no badge after finishing a module")
    shot(page, "16-course-complete")
    c.ok(not errors, "console errors: " + "; ".join(errors[:5]))
    ctx.close()
    return c


def t_math_fallback(browser, url):
    c = Check("maths fallback before KaTeX loads, and its upgrade")
    ctx = browser.new_context(viewport={"width": 375, "height": 760})
    held, gate = [], {"open": False}

    def hold_katex(r):
        # KaTeX's two scripts load one after the other, so the second is requested only
        # after the first is released: once the gate opens, let everything through.
        if not gate["open"] and "katex" in r.request.url and r.request.url.endswith(".js"):
            held.append(r)
        else:
            r.continue_()
    ctx.route("**/*", hold_katex)
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url)
    wait_ready(page)
    page.evaluate("window.__guide.showLesson('mod-f2', 2)")
    page.wait_for_timeout(400)
    fb = page.locator("#lesson-mod-f2-2 .math-fallback")
    c.ok(fb.count() > 0, "no fallback maths shown while KaTeX is held back")
    if fb.count():
        page.evaluate("document.querySelector('#lesson-mod-f2-2 .math-fallback').scrollIntoView({block: 'center'})")
        shot(page, "17-mobile-math-fallback")
        # the fallback must sit on the text baseline, not float above it
        lift = page.evaluate("""(() => { const m = document.querySelector('#lesson-mod-f2-2 .math-fallback');
            const r = m.getBoundingClientRect(); const p = m.parentElement; const probe = document.createElement('span');
            probe.textContent = 'x'; m.after(probe); const q = probe.getBoundingClientRect(); probe.remove();
            return Math.round(q.bottom - r.bottom); })()""")
        c.ok(abs(lift) <= 6, f"fallback maths sits {lift}px off the text line")
    # Money inside a formula ("=\$2.60") must not end the formula early in the fallback.
    page.evaluate("window.__guide.showLesson('mod-f3', 2)")
    page.wait_for_timeout(400)
    cut = page.evaluate("""[...document.querySelectorAll('#lesson-mod-f3-2 .math-fallback')]
        .map(m => m.dataset.texSource || '').filter(t => /\\\\$/.test(t))""")
    c.ok(page.locator("#lesson-mod-f3-2 .math-fallback").count() > 0, "no fallback maths in mod-f3/2 while KaTeX is held back")
    c.ok(not cut, f"fallback formulas cut at an escaped dollar: {cut[:3]}")
    page.evaluate("window.__guide.showLesson('mod-f2', 3)")
    gate["open"] = True
    for r in held:
        r.continue_()
    page.wait_for_function("window.__katexReady === true", timeout=90000)
    page.evaluate("window.__guide.showLesson('mod-f2', 2)")
    page.wait_for_timeout(500)
    left = page.locator("#lesson-mod-f2-2 .math-fallback").count()
    c.ok(left == 0, f"{left} fallback formulas were never upgraded after KaTeX arrived")
    c.ok(page.locator("#lesson-mod-f2-2 .katex").count() > 0, "lesson 2 maths not typeset after returning")
    page.evaluate("window.__guide.showLesson('mod-f3', 2)")
    page.wait_for_timeout(500)
    bad = page.locator("#lesson-mod-f3-2 .katex-error").count()
    c.ok(bad == 0, f"{bad} formulas in mod-f3/2 failed to render after the fallback upgrade")
    c.ok(not errors, "page errors: " + "; ".join(errors[:5]))
    ctx.close()
    return c


# Visible text that is still LaTeX source: a command such as "\\mu", or a $...$ pair.
RAW_TEX = r"""(sel) => { const out = []; document.querySelectorAll(sel).forEach(root => {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let t;
  while ((t = w.nextNode())) { const p = t.parentElement;
    if (!p || p.closest('.katex, script, style, [hidden], .money') || (!p.offsetParent && getComputedStyle(p).position !== 'fixed')) continue;
    if (/\\[a-zA-Z]{2,}|\$[^$\d\s][^$]*\$|\$\$/.test(t.nodeValue)) out.push(t.nodeValue.trim().slice(0, 70)); } });
  return out; }"""


def t_layout(browser, url):
    """Every lesson at phone, tablet and desktop widths: no sideways page scroll, no
    KaTeX parse errors, readout labels typeset inline, and one icon set (no emoji)."""
    c = Check("layout at every width, maths errors, icons")
    ctx, page, errors = open_page(browser, url, viewport=(1366, 860))
    page.wait_for_function("window.__katexReady === true", timeout=90000)
    G = guide_data(page)
    targets = [(m["id"], l["n"]) for m in G["modules"] for l in m["lessons"]]
    raw = []
    for w in (375, 820, 1366):
        page.set_viewport_size({"width": w, "height": 860})
        wide = []
        for mid, n in targets:
            page.evaluate(f"window.__guide.showLesson('{mid}', {n})")
            page.wait_for_timeout(120)
            r = page.evaluate("""(() => { const L = document.querySelector('.module.active > .lesson:not([hidden])');
                return [document.documentElement.scrollWidth - innerWidth, L.querySelectorAll('.katex-error').length]; })()""")
            if r[0] > 1:
                wide.append(f"{mid}/{n} +{r[0]}px")
            if w == 1366 and r[1]:
                c.ok(False, f"{mid}/{n} has {r[1]} KaTeX parse error(s)")
            if w == 1366:
                for h in page.evaluate(RAW_TEX, ".module.active > .lesson:not([hidden])"):
                    raw.append(f"{mid}/{n}: {h}")
        c.ok(not wide, f"page scrolls sideways at {w}px in: " + ", ".join(wide[:6]))
        print(f"    layout {w}px checked", flush=True)
    c.ok(not raw, "raw LaTeX shown in lessons: " + " | ".join(raw[:5]))
    # Win cards quote the lessons (takeaways, the next lesson's teaser): their maths
    # must be typeset and their text must not gain spaces before punctuation.
    win_raw, gaps = [], []
    for m in G["modules"]:
        for l in m["lessons"]:
            for t in [l["teaser"], *l["takeaways"]]:
                if re.search(r"\s[.,;:!?)]", t) or t.count("$") % 2:
                    gaps.append(f"{m['id']}/{l['n']}: {t[:60]}")
    for mid, n in targets:
        page.evaluate(f"window.__guide.showLesson('{mid}', {n}); window.__guide.finishLesson('{mid}', {n})")
        for h in page.evaluate(RAW_TEX, ".module.active > .lesson:not([hidden]) .win-card"):
            win_raw.append(f"{mid}/{n}: {h}")
    c.ok(page.locator(".win-card").count() == len(targets), "not every lesson produced a win card")
    c.ok(not win_raw, "raw LaTeX on win cards: " + " | ".join(win_raw[:5]))
    c.ok(not gaps, "teasers/takeaways with a stray space or a cut formula: " + " | ".join(gaps[:5]))
    # Readout labels: KaTeX inside the uppercase label stays inline and keeps its case.
    page.set_viewport_size({"width": 1366, "height": 860})
    page.evaluate("window.__guide.showLesson('mod-dirichlet', 1)")
    page.wait_for_timeout(300)
    bad = page.evaluate("""[...document.querySelectorAll('.module.active .chart-readout > div > span .katex')].filter(k =>
        getComputedStyle(k).textTransform !== 'none' || [...k.querySelectorAll('.katex-html > .base')].some(b => getComputedStyle(b).display === 'block')).length""")
    c.ok(page.locator(".module.active .chart-readout > div > span .katex").count() >= 2, "readout label maths not typeset")
    c.ok(bad == 0, f"{bad} readout label formulas broken onto separate lines or uppercased")
    # Recaps are styled cards: header with title and point count, typed cards.
    page.evaluate("window.__guide.showLesson('mod-f0', 6)")
    page.wait_for_timeout(300)
    rc = page.locator(".module.active > .lesson:not([hidden]) details.recap").first
    c.ok(rc.locator("summary .rc-title").count() == 1 and rc.locator("summary .rc-count").count() == 1, "recap header lacks title or point count")
    rc.locator("summary").click()
    page.wait_for_timeout(300)
    st = rc.evaluate("""d => { const g = s => getComputedStyle(d.querySelector(s));
        return {core: g('.rc-core').backgroundColor, trap: g('.rc-trap').backgroundColor, label: g('.rc-core .mb8-label').textTransform,
                grid: g('.mb8-grid').display, kinds: d.querySelectorAll('.rc-core,.rc-case,.rc-why,.rc-prereq,.rc-trap').length}; }""")
    c.ok(st["grid"] == "grid" and st["label"] == "uppercase", f"recap cards unstyled: {st}")
    c.ok(st["core"] not in ("rgba(0, 0, 0, 0)", "transparent") and st["trap"] != st["core"], f"recap core/trap cards not distinguished: {st}")
    c.ok(st["kinds"] == 5, f"recap has {st['kinds']} typed cards, expected 5")
    missing = page.evaluate("[...document.querySelectorAll('details.recap')].filter(d => !d.querySelector('.rc-core') || !d.querySelector('.rc-trap')).length")
    c.ok(missing == 0, f"{missing} recaps lack a typed core idea or trap card")
    shot(page, "20-recap-open")
    # Money amounts are text, not maths.
    page.evaluate("window.__guide.showLesson('mod-f3', 2)")
    page.wait_for_timeout(300)
    c.ok(page.locator(".module.active .money").count() >= 5, "dollar amounts not protected from maths typesetting")
    c.ok(not page.evaluate("[...document.querySelectorAll('.module.active .katex-mathml annotation')].some(a => /expected winnings|each\\. One ticket/.test(a.textContent))"),
         "prose between dollar amounts still typeset as maths")
    # One icon set.
    emoji = page.evaluate(r"""(() => { const t = document.body.innerText; const m = t.match(/[\u{1F300}-\u{1FAFF}]/gu); return m ? [...new Set(m)].join(' ') : ''; })()""")
    c.ok(not emoji, f"emoji still shown: {emoji}")
    c.ok(page.locator("#navList .nav-badge svg.ico").count() == len(G["modules"]) + 2, "sidebar badges are not all line icons")
    missing = page.evaluate("[...document.querySelectorAll('svg.ico use')].map(u => u.getAttribute('href')).filter(h => !document.querySelector(h)).length")
    c.ok(missing == 0, f"{missing} icons point at a missing symbol")
    page.evaluate("window.showModule('mod-welcome')")
    page.wait_for_timeout(300)
    c.ok(page.locator("#homeBadges .badge .b-icon svg.ico").count() == page.locator("#homeBadges .badge").count(), "badge shelf icons missing")
    shot(page, "18-icons-home")
    c.ok(not errors, "console errors: " + "; ".join(errors[:5]))
    ctx.close()
    return c


# Maths written as plain text instead of $...$ (rendered by KaTeX). "·" separators and
# word arrows such as "prior → posterior" are prose and are allowed.
PLAIN_MATH = re.compile(
    r"[α-ωΓΔΘΛΞΠΣΦΨΩ≤≥≠≈∝∑∏∫√∞∈∩∪±⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ₀₁₂₃₄₅₆₇₈₉ₖ]"
    r"|(?<![A-Za-z])(?:[A-Za-z]|Beta|Dir|Bin|Bern|Mult|Var|Cov|SD)\([^()\s]{1,16}\)"
    r"|(?<![A-Za-z])[A-Za-z]\s?[=<>]\s?[-−]?[\dA-Za-z(]")
MATH_SEG = re.compile(r"(?<!\\)\$\$(?:\\.|[^$\\])+?\$\$|(?<!\\)\$(?:\\.|[^$\\])+?(?<!\\)\$", re.S)


def plain_math_hits(text):
    return [m.group(0) for m in PLAIN_MATH.finditer(MATH_SEG.sub(" ", text))]


def t_plain_math(browser, url):
    c = Check("no plain-text maths")
    html = (DIST / "index.html").read_text(encoding="utf-8")
    # 1. Text attributes that the runtime shows in repair panels, notes and recaps.
    attr_re = re.compile(r'\s(data-explanation|data-v10-(?:question|correct|rule|idea|example|trap|prereqs)'
                         r'|data-v27-insight|data-check-title)="([^"]*)"')
    bad = []
    import html as htmllib
    for m in attr_re.finditer(html):
        val = htmllib.unescape(m.group(2))
        hits = plain_math_hits(re.sub(r"<[^>]+>", " ", val))
        # A raw < or > inside $...$ is read as an HTML tag when the note is inserted, cutting the formula off.
        hits += [s for s in MATH_SEG.findall(val) if re.search(r"[<>]", s)]
        if hits:
            bad.append(f"{m.group(1)}: {hits[0]!r} in {val[:70]!r}")
    c.ok(not bad, f"{len(bad)} text attributes hold plain maths, e.g. {bad[:3]}")
    # 2. Rendered lesson text (including the JS-built example and practice lists).
    ctx, page, errors = open_page(browser, url)
    # Lessons typeset their maths when first opened; do it for every module now, as the app would.
    page.wait_for_function("typeof window.renderLessonMath === 'function' && typeof window.renderMathInElement === 'function'")
    page.evaluate("document.querySelectorAll('section.module, [data-module]').forEach(s => window.renderLessonMath(s))")
    page.evaluate("document.querySelectorAll('article.lesson').forEach(a => { if (!a.querySelector('.katex')) window.renderDynamicMath(a); })")
    found = page.evaluate(r"""(() => {
        const skip = 'script,style,svg,canvas,code,pre,kbd,select,option,textarea,input,.katex,.math-fallback';
        const answer = 'toy-option check-option sp-option mission-option'.split(' ');
        const out = [];
        document.querySelectorAll('article.lesson').forEach(a => {
            const w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT);
            let t;
            while ((t = w.nextNode())) {
                const el = t.parentElement;
                if (!t.nodeValue.trim() || el.closest(skip)) continue;
                const btn = el.closest('button');
                if (btn && !answer.some(k => btn.classList.contains(k))) continue;
                if (el.closest('[data-live-readout], .widget-readout')) continue;
                out.push([a.dataset.lesson, t.nodeValue]);
            }
        });
        return out;
    })()""")
    bad = [(k, h[0], v.strip()[:70]) for k, v in found for h in [plain_math_hits(v)] if h]
    c.ok(not bad, f"{len(bad)} lesson text nodes hold plain maths, e.g. {bad[:4]}")
    # Maths that failed to render: KaTeX errors, or TeX left showing (a stray $ or \command).
    raw = [(k, v.strip()[:70]) for k, v in found if re.search(r"\$(?![\d.,])\S|\\[a-zA-Z]{2,}", v)]
    c.ok(not raw, f"{len(raw)} lesson text nodes show unrendered TeX, e.g. {raw[:4]}")
    errs = page.evaluate("document.querySelectorAll('article.lesson .katex-error').length")
    c.ok(errs == 0, f"{errs} KaTeX render errors in lessons")
    ctx.close()
    # 3. Question strings of the runtime repair drills.
    js = (ROOT / "src" / "scripts" / "guide-runtime.js").read_text(encoding="utf-8")
    bad = []
    for line in js.splitlines():
        if not re.search(r"\b(?:Rmc|Rnum|RP)\(", line):
            continue
        for m in re.finditer(r"'((?:\\.|[^'\\])*)'", line):
            s = m.group(1).encode().decode("unicode_escape", "ignore") if "\\u" in m.group(1) else m.group(1)
            if re.search(r"\.includes\(\s*$", line[:m.start()]):
                continue
            hits = plain_math_hits(s.replace("\\\\", "\\"))
            if hits:
                bad.append(f"{hits[0]!r} in {s[:60]!r}")
    c.ok(not bad, f"{len(bad)} repair-drill strings hold plain maths, e.g. {bad[:3]}")
    return c


TESTS = {
    "home": t_home_first_visit, "lesson": t_lesson_flow, "resume": t_resume, "review": t_review_queue,
    "puzzle": t_puzzle_and_placement, "module": t_module_complete, "toolkit": t_toolkit_detour,
    "skills": t_skills_and_scoring, "game": t_game, "content": t_content_cleanups,
    "widgets": t_widgets_still_work, "mobile": t_mobile, "offline": t_offline, "all-lessons": t_every_lesson,
    "recommendations": t_recommendations, "math-fallback": t_math_fallback, "layout": t_layout,
    "plain-math": t_plain_math,
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", default="")
    args = ap.parse_args()
    names = [n for n in args.only.split(",") if n] or list(TESTS)
    httpd, url = serve()
    failed = 0
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for name in names:
            t0 = time.time()
            try:
                res = TESTS[name](browser, url)
                status = "PASS" if not res.failures else "FAIL"
                detail = "" if not res.failures else "\n    - " + "\n    - ".join(res.failures)
            except Exception:
                status, detail = "ERROR", "\n" + traceback.format_exc()
            if status != "PASS":
                failed += 1
            print(f"[{status}] {name} ({time.time() - t0:.1f}s){detail}", flush=True)
        browser.close()
    httpd.shutdown()
    print(f"\n{len(names) - failed}/{len(names)} passed")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
