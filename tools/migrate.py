"""One-time migration: original single-file guide -> editable source tree.

Run once:  python tools/migrate.py
Reads   original/probability-distributions.html
Writes  src/styles/guide.css, src/scripts/guide-runtime.js,
        src/content/<module>/<NN>-<slug>.html (one file per lesson),
        src/content/skills.html, src/modules.json (lesson list; missions are
        merged in from src/data/missions.json by the build).

After migration, edit files in src/ and run tools/build.py. Re-running this
script overwrites src/content, guide.css, guide-runtime.js and modules.json.
"""
import hashlib
import json
import random
import re
import sys
from pathlib import Path

from bs4 import BeautifulSoup, Comment, NavigableString, Tag

sys.path.insert(0, str(Path(__file__).parent))
from notation_fixes import FIXES  # noqa: E402
import icons  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
ORIGINAL = ROOT / "original" / "probability-distributions.html"
SRC = ROOT / "src"

# Module registry: nav label, group, kind ("core" = on the main path,
# "reference" = look-up pages), badge emoji, and which lesson titles are optional
# "Going deeper" material (regexes matched against the lesson title).
MODULES = [
    ("mod-f0", "Outcomes, events & sample spaces", "Foundations", "core", "die", []),
    ("mod-f1", "What probability measures", "Foundations", "core", "measure", [r"^Calibration"]),
    ("mod-f1b", "NOT, OR, AND & independence", "Foundations", "core", "venn", []),
    ("mod-f2", "From outcomes to random variables", "Foundations", "core", "mapping", []),
    ("mod-f2b", "PMFs, PDFs & CDFs", "Foundations", "core", "cdf", []),
    ("mod-f3", "Mean, variance & spread", "Foundations", "core", "balance",
     [r"Distribution variance versus"]),
    ("mod-f4", "Conditioning & Bayes", "Foundations", "core", "tree",
     [r"Continuous marginalisation"]),
    ("mod-bernoulli", "Bernoulli", "Core distributions", "core", "bernoulli",
     [r"Practical computation", r"More worked examples"]),
    ("mod-binomial", "Binomial", "Core distributions", "core", "binomial",
     [r"Normalisation is guaranteed by the binomial theorem"]),
    ("mod-beta", "Beta", "Core distributions", "core", "beta",
     [r"Gamma recurrence", r"Gamma extends", r"MAP, MLE, and posterior mean", r"More worked examples",
      r"When Beta is not enough", r"normalis", r"Proving", r"[Ii]ntegral"]),
    ("mod-multinomial", "Multinomial", "Core distributions", "core", "counts",
     [r"Lagrange", r"[Cc]onstrained", r"normalis", r"Proving", r"induction",
      r"More worked examples", r"[Cc]ovariance", r"[Ss]oftmax"]),
    ("mod-dirichlet", "Dirichlet", "Core distributions", "core", "simplex",
     [r"normalis", r"Proving", r"induction", r"Gamma", r"More worked examples",
      r"[Aa]ggregation", r"[Mm]arginal", r"[Ee]ntropy", r"Jacobian"]),
    ("mod-gaussian", "Gaussian", "Core distributions", "core", "bell",
     [r"From one dimension to many", r"Change of variables", r"eigenvectors",
      r"marginals and conditionals", r"More worked examples", r"Proving the Gaussian",
      r"Differential entropy"]),
    ("mod-together", "How they all connect", "Bring it together", "core", "network", []),
    ("mod-math-tools", "Maths toolkit", "Reference & practice", "reference", "toolbox", []),
    ("mod-examples", "36 worked examples", "Reference & practice", "reference", "pages", []),
    ("mod-practice", "25 mastery problems", "Reference & practice", "reference", "summit", []),
    ("mod-glossary", "Glossary & formulas", "Reference & practice", "reference", "book", []),
]

BOILERPLATE_SENTENCES = [
    "Then try the three questions below them with the same method, and reveal each answer to check.",
    "If a section feels like a repeat, skim it on a first reading and come back to it later.",
    "The numbered sections below return to each idea above and add the reasoning, derivations and edge cases.",
    "The worked examples that used to sit here now appear beside the concepts they illustrate.",
]
REMOVE_PARAGRAPHS = [
    re.compile(r"^The formula is built up step by step earlier in this guide"),
    re.compile(r"^This formula is read aloud in the same walkthrough earlier in this guide"),
    re.compile(r"^How this lesson opens\."),
    re.compile(r"^Second pass\."),
    re.compile(r"^Compact derivation\. Read each line by naming the operation"),
]

LATEX_WORDS = {
    r"\mu": "μ", r"\sigma": "σ", r"\Sigma": "Σ", r"\alpha": "α", r"\beta": "β",
    r"\gamma": "γ", r"\Gamma": "Γ", r"\lambda": "λ", r"\Lambda": "Λ", r"\pi": "π",
    r"\theta": "θ", r"\Omega": "Ω", r"\omega": "ω", r"\epsilon": "ε",
    r"\varepsilon": "ε", r"\rho": "ρ", r"\tau": "τ", r"\phi": "φ", r"\eta": "η",
    r"\le": "≤", r"\leq": "≤", r"\ge": "≥", r"\geq": "≥", r"\ne": "≠", r"\neq": "≠",
    r"\mid": "|", r"\cdot": "·", r"\times": "×", r"\in": "∈", r"\cap": "∩",
    r"\cup": "∪", r"\infty": "∞", r"\sum": "Σ", r"\prod": "Π", r"\int": "∫",
    r"\approx": "≈", r"\to": "→", r"\ldots": "…", r"\cdots": "…", r"\partial": "∂",
    r"\nabla": "∇", r"\sqrt": "√", r"\log": "log", r"\exp": "exp", r"\ln": "ln",
}


def latex_to_text(s: str) -> str:
    """Plain-text reading of inline LaTeX, for attributes screen readers announce."""
    def conv(m):
        t = m.group(1)
        t = re.sub(r"\\(?:d|t)?frac\{([^{}]*)\}\{([^{}]*)\}", r"(\1)/(\2)", t)
        t = re.sub(r"\\(?:mathbf|boldsymbol|mathrm|text|operatorname|mathbb|widehat|hat|bar)\s*\{([^{}]*)\}", r"\1", t)
        t = re.sub(r"\\(?:mathbf|boldsymbol|mathrm|mathbb)\s*(\\?[A-Za-z])", r"\1", t)
        for k in sorted(LATEX_WORDS, key=len, reverse=True):
            t = re.sub(re.escape(k) + r"(?![A-Za-z])", LATEX_WORDS[k], t)
        t = re.sub(r"\^\{([^{}]*)\}", r"^\1", t)
        t = re.sub(r"_\{([^{}]*)\}", r"_\1", t)
        t = re.sub(r"\\[,;!: ]", " ", t)
        t = re.sub(r"\\left|\\right", "", t)
        t = t.replace("\\{", "{").replace("\\}", "}")
        t = re.sub(r"\\([A-Za-z]+)", r"\1", t)
        t = t.replace("{", "").replace("}", "")
        return t
    s = re.sub(r"\$\$(.+?)\$\$", conv, s)
    s = re.sub(r"\$(.+?)\$", conv, s)
    return re.sub(r"\s+", " ", s).strip()


def slugify(text: str, maxlen=48) -> str:
    text = latex_to_text(text).lower()
    text = re.sub(r"[^a-z0-9]+", "-", text).strip("-")
    return (text[:maxlen].rstrip("-")) or "lesson"


def words(el) -> int:
    return len(el.get_text(" ", strip=True).split())


def strip_number(title: str) -> str:
    return re.sub(r"^\s*\d+\.\s*", "", title).strip()


def tag_children(el):
    return [c for c in el.children if isinstance(c, Tag)]


def clean_fragment(root: Tag, soup):
    """Content-level clean-ups applied to every lesson."""
    # 1. Internal design notes shown to learners.
    for el in root.select(".toy-scale-note"):
        el.decompose()
    for el in root.select(".analogy-box"):
        lab = el.select_one(".box-label")
        if lab is not None and lab.get_text(" ", strip=True).startswith("New learning tool"):
            el.decompose()
    # One symbol for the sample space everywhere: the lessons use Omega.
    for f in root.select(".formula"):
        if f.get_text(strip=True).startswith("S = {"):
            f.string = "\u03a9 = " + f.get_text(strip=True)[4:]
            note = f.find_next_sibling(class_="formula-note")
            b = note.find("b") if note is not None else None
            if b is not None and b.get_text(strip=True) == "S":
                b.string = "\u03a9 (capital omega)"
    for p in root.find_all(["p", "div"], class_=["lead-in", "callout-try"]):
        t = p.get_text(" ", strip=True)
        if any(rx.search(t) for rx in REMOVE_PARAGRAPHS):
            if t.startswith("The formula is built up step by step"):
                # The formula that follows restates one built in an earlier lesson.
                nxt = p.find_next_sibling()
                if nxt is not None and "deep-formula" in nxt.get("class", []):
                    nxt["class"] = nxt.get("class", []) + ["recall-formula"]
            p.decompose()
    # 2. Repeated boilerplate sentences.
    for sentence in BOILERPLATE_SENTENCES:
        for s in root.find_all(string=re.compile(re.escape(sentence))):
            new = s.replace(sentence, "").rstrip()
            s.replace_with(NavigableString(new))
    for el in root.select(".fb-arrive"):
        if el.get_text(" ", strip=True).startswith("Only after that do we compress the reasoning"):
            el.decompose()
    # 4. "In brief" cards become a collapsed recap.
    for mb in root.select("section.mastery-bridge-v8"):
        h = mb.find("h3")
        title = h.get_text(" ", strip=True) if h else "Recap"
        title = re.sub(r"^In brief:\s*", "", title)
        details = soup.new_tag("details")
        details["class"] = ["recap"]
        if mb.get("data-v8-for-ladder"):
            details["data-for-ladder"] = mb["data-v8-for-ladder"]
        summary = soup.new_tag("summary")
        npoints = len(mb.select(".mb8-card"))
        for cls, text in (("rc-kicker", "Recap"), ("rc-title", strip_number(title)),
                          ("rc-count", f"{npoints} key points" if npoints else "")):
            if text:
                span = soup.new_tag("span", attrs={"class": cls})
                span.string = text
                summary.append(span)
        details.append(summary)
        kicker = mb.select_one(".mb8-kicker")
        if kicker:
            kicker.decompose()
        if h:
            h.decompose()
        body = soup.new_tag("div")
        body["class"] = ["recap-body"]
        for c in list(mb.children):
            body.append(c.extract())
        # Each card says what kind of point it is, for styling.
        kinds = {"core idea": "rc-core", "concrete case": "rc-case", "why it works": "rc-why",
                 "what this builds on": "rc-prereq", "common trap": "rc-trap"}
        for card in body.select(".mb8-card"):
            lab = card.select_one(".mb8-label")
            kind = kinds.get(lab.get_text(" ", strip=True).lower()) if lab else None
            if kind:
                card["class"] = card.get("class", []) + [kind]
        details.append(body)
        mb.replace_with(details)
    # 5. Practice ladders: friendlier labels, three questions up front, extras folded.
    for lad in root.select(".toy-ladder"):
        local = lad.get("data-local-toy") == "true"
        k = lad.select_one(".toy-kicker")
        if k:
            if "post-teaching-checkpoint" in lad.get("class", []):
                k.string = "Challenge · put the ideas together"
            else:
                k.string = "Quick practice"
        h4 = lad.find("h4")
        if h4 and h4.string:
            h4.string = strip_number(h4.get_text())
        steps = lad.select(".toy-step")
        badge = lad.select_one(".toy-badge")
        if badge:
            badge.string = f"{min(3, len(steps))} questions" + (
                f" + {len(steps) - 3} extra" if len(steps) > 3 else "")
        for st in steps:
            pts = st.select_one(".toy-points")
            if pts:
                weight = int(st.get("data-weight", "1") or 1) if local else 6
                pts.string = f"+{weight} XP"
        if len(steps) > 3:
            extra = soup.new_tag("details")
            extra["class"] = ["more-practice"]
            sm = soup.new_tag("summary")
            sm.string = f"More practice · {len(steps) - 3} extra question{'s' if len(steps) - 3 != 1 else ''}"
            extra.append(sm)
            steps[3].insert_before(extra)
            for st in steps[3:]:
                extra.append(st.extract())
    for k in root.select(".toy-kicker"):
        if "Toy-problem" in k.get_text():
            k.string = "Challenge · put the ideas together"
    # 6. Duplicated "Machine-learning connection." label inside ML boxes.
    for box in root.select(".ml-link"):
        for b in box.find_all(["b", "strong"]):
            if b.get_text(strip=True) == "Machine-learning connection.":
                b.decompose()
                break
    # 7. Rewritten notation questions.
    for st in root.select(".toy-step"):
        tid = st.get("data-toy-id", "")
        for key, (question, options) in FIXES.items():
            if tid == key:
                q = st.select_one(".toy-question")
                q.clear()
                q.append(BeautifulSoup(question, "html.parser"))
                holder = st.select_one(".toy-options")
                buttons = holder.select(".toy-option")
                # keep the original display order of indices, assign new text
                order = [int(b["data-index"]) for b in buttons]
                for b, idx in zip(buttons, order):
                    b.clear()
                    b.append(BeautifulSoup(options[idx], "html.parser"))
                st["data-correct"] = "0"
                st["data-v10-question"] = latex_to_text(question)
                st["data-v10-correct"] = latex_to_text(options[0])
                fb = st.select_one(".toy-feedback")
                if fb is not None:
                    fb["data-explanation"] = options[0] + "."
                st["data-rewritten"] = "notation"
                break
    # 8. Screen-reader labels must not contain raw LaTeX.
    for el in root.find_all(attrs={"aria-label": True}):
        if "$" in el["aria-label"] or "\\" in el["aria-label"]:
            el["aria-label"] = latex_to_text(el["aria-label"])
    for el in root.find_all(attrs={"aria-label": re.compile(r"^Prerequisite teaching for")}):
        el["aria-label"] = el["aria-label"].replace("Prerequisite teaching for", "Recap:")
    # 9. Deep-lesson headings lose their "N." prefix (the lesson header numbers them).
    for h in root.select("h3.deep-h"):
        if re.match(r"^\s*\d+\.", h.get_text(" ", strip=True)):
            h["data-lesson-break"] = "true"
        if h.string:
            h.string = strip_number(h.string)
    # 9b. Tables scroll inside their own box on narrow screens instead of widening the page.
    for table in root.find_all("table"):
        if table.find_parent(class_=["deep-table-wrap", "table-scroll"]) is None:
            table.wrap(soup.new_tag("div", attrs={"class": "table-scroll"}))
    # 9c. Emoji note markers become line icons, matching the rest of the guide.
    for span in root.select(".book-icon"):
        name = "trophy" if "\U0001F3C6" in span.get_text() else "book"
        span.clear()
        span.append(BeautifulSoup(icons.use(name), "html.parser"))
    # 9d. Formulas wrapped in <code> are never typeset (the maths renderer skips code),
    #     so the learner saw "$\mu$" literally. Rebuild them as one LaTeX formula.
    for code in root.find_all("code"):
        if "$" not in code.get_text():
            continue
        tex = ""
        for ch in code.children:
            if isinstance(ch, NavigableString):
                tex += str(ch).replace("$", "")
            elif ch.name in ("sup", "sub"):
                tex += ("^{" if ch.name == "sup" else "_{") + ch.get_text() + "}"
            else:
                tex += ch.get_text().replace("$", "")
        code.replace_with(NavigableString("$" + tex.replace("\u2212", "-").strip() + "$"))
    # 9e. The source almost always listed the correct option first (591 of 626
    #     questions), so "pick the first one" was a winning strategy. Reorder each
    #     question's options; data-index (the answer id grading uses) stays with its option.
    for step in root.select(".toy-step[data-correct]"):
        capitalise_options(step)
        order_toy_options(step)
    # 9e2. Calculation questions were tagged twice: most rungs say "WORK IT OUT" in
    #      their text and a stylesheet rule appended " · work it out" again, giving
    #      "Question 1 of 3 · WORK IT OUT · calculate · WORK IT OUT". Put the label in
    #      the text of every calculation rung; the stylesheet rule is switched off.
    for step in root.select('.toy-step[data-math="true"]'):
        rung = step.select_one(".toy-rung")
        if rung is None or "work it out" in rung.get_text().lower():
            continue
        role = rung.select_one(".toy-rung-role")
        label = NavigableString(" · WORK IT OUT")
        if role is not None:
            role.insert_before(label)
        else:
            rung.append(label)
    # 9f. Sentences that pointed at the old page layout.
    apply_text_fixes(root)
    # 10. Money written with "$" (e.g. "$2.60") was paired up as maths, so the prose
    #     between two amounts was typeset as one long formula.
    protect_currency(root, soup)
    # 11. Two questions were stored with doubled backslashes, which KaTeX reads as
    #     line breaks ("$\\frac{d}{d\\mu}$").
    double = re.compile(r"\\\\(?=[A-Za-z])")
    for t in list(root.find_all(string=re.compile(r"\\\\frac"))):
        t.replace_with(NavigableString(double.sub(r"\\", str(t))))
    for el in root.find_all(attrs={"data-v10-question": re.compile(r"\\\\frac")}):
        el["data-v10-question"] = double.sub(r"\\", el["data-v10-question"])
    # 12. "\mathcal \mathcal N" (a repeated command in the original) is a KaTeX parse error.
    twice = re.compile(r"\\mathcal\s*\\mathcal\b")
    for t in list(root.find_all(string=twice)):
        t.replace_with(NavigableString(twice.sub(r"\\mathcal", str(t))))
    for el in root.find_all(True):
        for k, v in list(el.attrs.items()):
            if isinstance(v, str) and twice.search(v):
                el[k] = twice.sub(r"\\mathcal", v)


_NUM_OPTION = re.compile(r"[$\s]*([-\u2212]?\d*\.?\d+)(?:/(\d+))?\s*%?[$\s]*")
_LAST_OPTION = re.compile(r"^(none of (the|these)|all of (the|these)|neither|both of (the|these))\b", re.I)


def _option_value(text: str):
    m = _NUM_OPTION.fullmatch(text)
    if not m:
        return None
    v = float(m.group(1).replace("\u2212", "-"))
    return v / float(m.group(2)) if m.group(2) else v


def capitalise_options(step: Tag):
    """Answer options written as sentence tails ("the random variable.") start with a
    capital like every other option. Single symbols and short maths answers ("x is the
    random variable ...", "cm²", "a+b", "n!") are left alone."""
    for opt in step.select(".toy-options .toy-option"):
        first = next((t for t in opt.find_all(string=True) if t.strip()), None)
        if first is None or first.find_parent(class_="katex") is not None:
            continue
        text = str(first)
        stripped = text.lstrip()
        m = re.match(r"([a-z][a-z\-]*)(?=[\s,;:])", stripped)
        if m is None or (len(m.group(1)) < 2 and m.group(1) != "a") or len(opt.get_text(" ", strip=True).split()) < 2:
            continue
        lead = text[: len(text) - len(stripped)]
        first.replace_with(NavigableString(lead + stripped[0].upper() + stripped[1:]))


def order_toy_options(step: Tag):
    """Put a question's options in an order that says nothing about the answer:
    Yes/No stays Yes-then-No (the answers are already split evenly), numbers go
    smallest first, anything else is shuffled with a seed taken from the question,
    so the order is the same on every visit. "None/All of the above" stays last."""
    opts = step.select(".toy-option")
    if len(opts) < 2 or any(o.parent is not opts[0].parent for o in opts):
        return
    parent = opts[0].parent
    texts = [o.get_text(" ", strip=True) for o in opts]
    if sorted(t.lower() for t in texts) == ["no", "yes"]:
        ordered = sorted(opts, key=lambda o: o.get_text(strip=True).lower() != "yes")
    elif all(_option_value(t) is not None for t in texts):
        ordered = sorted(opts, key=lambda o: _option_value(o.get_text(" ", strip=True)))
    else:
        seed = hashlib.sha256(("toy-order|" + step.get("data-toy-id", "") + "|" + step.get_text(" ", strip=True)).encode()).digest()
        rng = random.Random(seed)
        keep_last = [o for o in opts if _LAST_OPTION.match(o.get_text(" ", strip=True))]
        ordered = [o for o in opts if o not in keep_last]
        rng.shuffle(ordered)
        ordered += keep_last
    anchor = opts[-1].next_sibling
    for o in opts:
        o.extract()
    for o in ordered:
        if anchor is not None and anchor.parent is parent:
            anchor.insert_before(o)
        else:
            parent.append(o)



# The original was one long page of "chapters" and numbered "sections"; the guide is
# now modules of short lessons, some moved or made optional. These sentences pointed
# at the old layout (or at things that never existed, such as an interactive that was
# only questions). Each must match at least once, so a stale fix fails loudly.
TEXT_FIXES = [
    ("By the end of this section, you should be able to", "By the end of this module, you should be able to"),
    ("This section gives you the vocabulary", "This module gives you the vocabulary"),
    ("the Bernoulli chapter develops the idea", "the Bernoulli module develops the idea"),
    ("marginal probability in the Bayes section", "marginal probability in the Conditioning & Bayes module"),
    ("(both introduced in the next chapter)", "(both derived in the Binomial module)"),
    ("The next section explains why those last two cases need different",
     "The PMFs, PDFs & CDFs module explains why those last two cases need different"),
    ("The Gaussian section will use", "The Gaussian module will use"),
    ("motivates Beta priors in the next chapter", "motivates Beta priors in the next module"),
    ("(next chapter section)", "(the next module)"),
    ("The demo above shows the posterior narrowing as more flips come in.",
     "The demo at the start of this module showed the posterior narrowing as more flips came in."),
    ("explained later in this chapter", "explained later in this module"),
    ("How to read this chapter and its symbols", "Symbols in this module"),
    ("The lessons above build intuition with the interactive labs. The numbered sections below repeat each idea with derivations. First pass: lessons plus each “Key idea” card. Second pass: the derivations.",
     "Each symbol keeps the meaning below in every lesson of this module; come back here whenever one is unclear."),
    ("The lessons above build intuition with the interactive labs; the numbered sections repeat each idea with derivations. Do the lessons and “Key idea” cards first.",
     "Each symbol keeps the meaning below in every lesson of this module; come back here whenever one is unclear."),
    ("Two passes.", "Keep this handy."),
    ("the sample size in the Gaussian chapter", "the sample size in the Gaussian module"),
    ("The table maps each idea in this chapter to the story you met at the start of the lesson.",
     "The table maps each idea in this module to the story you met in its first lesson."),
    ("The Dirichlet section will visualise this directly.", "The Dirichlet module will visualise this directly."),
    ("This section is a mixed review", "This lesson is a mixed review"),
    ("the Dirichlet–Multinomial in the next chapter models", "the Dirichlet–Multinomial in the next module models"),
    ("a signpost for this section", "a signpost for this lesson"),
    ("This section does two separate jobs", "This lesson does two separate jobs"),
    ("from Section 9 is just the observed proportion", "from the maximum-likelihood lesson is just the observed proportion"),
    ("the simplex introduced in this section", "the simplex introduced in this module"),
    ("The interactive below lets you change two shares and watch the third be forced by that total.",
     "Fix any two shares and the third is forced by that total; the questions below build on that."),
    ("This section collects related ideas", "This lesson collects related ideas"),
    ("In the earlier chapters", "In the earlier modules"),
    ("a special case in the Binomial section", "a special case in the Binomial module"),
    ("The later eigenvector section will derive", "The eigenvector lesson later in this module will derive"),
    ("(proved earlier in this chapter)", "(proved in the Going deeper lesson on normalisation)"),
    ("This section pins down", "This lesson pins down"),
    ("the change-of-variables idea from the previous section", "the change-of-variables idea from the previous lesson"),
    ("The numerical KL example below gives the concrete feel; the full proof", "The full proof"),
    ("the Lagrange-multiplier work in the Multinomial chapter", "the Lagrange-multiplier work in the Multinomial module"),
    ("uses different tools in each chapter", "uses different tools in each module"),
    ("In the Binomial chapter this lets us", "In the Binomial module this lets us"),
    ("developed in the derivatives section", "developed in the derivatives topic of this toolkit"),
    ("identify any section that still needs review", "identify any module that still needs review"),
    ("one of the most useful facts in the entire book, and the reason Section 2.3 runs so long",
     "one of the most useful facts in Bishop’s whole book, and the reason his Section 2.3 runs so long"),
]
TEXT_FIX_HITS = {old: 0 for old, _ in TEXT_FIXES}


def apply_text_fixes(root: Tag):
    for t in list(root.find_all(string=True)):
        if isinstance(t, Comment) or t.parent is None or t.parent.name in ("script", "style"):
            continue
        text = str(t)
        new = text
        for old, rep in TEXT_FIXES:
            if old in new:
                TEXT_FIX_HITS[old] += new.count(old)
                new = new.replace(old, rep)
        if new != text:
            t.replace_with(NavigableString(new))
    # The Gaussian reading path listed the old page's section numbers.
    for box in root.select(".analogy-box"):
        lab = box.select_one(".box-label")
        if lab is None or lab.get_text(strip=True) != "Symbols in this module":
            continue
        for para in box.find_all("p"):
            if "§1–9" in para.get_text():
                para.clear()
                b = soup_new(root, "b", "Reading path.")
                para.append(b)
                para.append(" The core lessons build one variable first, then several variables (the density, "
                            "the Jacobian, eigenvectors and ellipses, marginals and conditionals), then the "
                            "Bayesian update. The Going deeper lessons hold the optional proofs and theory "
                            "(normalisation and entropy). Do the core lessons and their recaps first.")
                TEXT_FIX_HITS.setdefault("gaussian reading path", 0)
                TEXT_FIX_HITS["gaussian reading path"] += 1


def soup_new(root: Tag, name: str, text: str) -> Tag:
    top = root
    while top.parent is not None:
        top = top.parent
    tag = top.new_tag(name)
    tag.string = text
    return tag


MONEY = re.compile(r"\$\d[\d,]*(?:\.\d+)?")
PROSE_IN_MATH = re.compile(r"(?<![\\{a-zA-Z])[A-Za-z]{2,}(?:[ ,;.]+[A-Za-z]{2,}){1,}")


def _math_is_prose(tex: str) -> bool:
    core = re.sub(r"\\(?:text|mathrm|operatorname|textbf|mathbf|mbox)\s*\{[^{}]*\}", "", tex)
    return bool(PROSE_IN_MATH.search(core)) or tex[:1].isspace() or tex[-1:].isspace()


def currency_positions(text: str):
    """Indexes of "$" signs in `text` that are money, not maths delimiters.
    Pair delimiters left to right; a pair whose content reads as prose means its
    opening "$" was money, so mark it and pair again from the next "$"."""
    out, i = [], 0
    while True:
        a = text.find("$", i)
        if a < 0:
            return out
        if text.startswith("$$", a):
            b = text.find("$$", a + 2)
            if b < 0:
                return out
            i = b + 2
            continue
        b = text.find("$", a + 1)
        if b < 0:
            if MONEY.match(text, a):
                out.append(a)
            return out
        if MONEY.match(text, a) and _math_is_prose(text[a + 1:b]):
            out.append(a)
            i = b if not text.startswith("$$", b) else b
            continue
        i = b + 1


def protect_currency(root: Tag, soup):
    """Wrap each money amount in its own span, so no maths pair can span it."""
    for t in list(root.find_all(string=lambda s: "$" in s)):
        if t.parent is None or t.parent.name in ("script", "style") or isinstance(t, Comment):
            continue
        text = str(t)
        pos = currency_positions(text)
        if not pos:
            continue
        parts, last = [], 0
        for a in pos:
            m = MONEY.match(text, a)
            parts.append(NavigableString(text[last:a]))
            span = soup.new_tag("span", attrs={"class": "money"})
            span.string = m.group(0)
            parts.append(span)
            last = m.end()
        parts.append(NavigableString(text[last:]))
        for part in parts:
            t.insert_before(part)
        t.extract()


# For each top-level h2 section of a module's first pass, where it goes:
#   an int  -> merged (placed first) into that deep lesson (0-based), so each idea
#              is taught once, in one lesson;
#   "opener"-> appended to the module's "Start here" lesson;
#   None    -> kept as a lesson of its own.
PAIRS = {
    "mod-f0": [2],
    "mod-f1": [1, 3, 2],
    "mod-f1b": [0, 1, 2, 3],
    "mod-f2": [1, 4],
    "mod-f2b": [1, 2, 5, 2],
    "mod-f3": [0, 1],
    "mod-f4": ["opener", 0, 0, 1, 5],
    "mod-bernoulli": [1, 3],
    "mod-binomial": [2, 5, 6],
    "mod-beta": [1, 4, 5, 7],
    "mod-multinomial": [1],
    "mod-dirichlet": [1, 3, 5],
    "mod-gaussian": [1, 5, 3, None, 6, 13],
    "mod-together": ["opener"],
}
# The interactive each module opens with ("play first"): a canvas id, or the
# start of the panel's text when it has no canvas.
PLAY_PANEL = {
    "mod-f0": "Interactive sample space",
    "mod-f1": "chart-lln",
    "mod-f2b": "chart-discretize",
    "mod-f3": "chart-balance",
    "mod-f4": "chart-bayescalc",
    "mod-bernoulli": "chart-bernoulli",
    "mod-binomial": "chart-binomial",
    "mod-beta": "chart-beta-update",
    "mod-multinomial": "chart-multinomial",
    "mod-dirichlet": "chart-dirichlet",
    "mod-gaussian": "chart-galton",
}


def split_first_pass(children):
    """Opener (everything before the first h2) and one segment per h2."""
    opener, segments = [], []
    for c in children:
        if c.name == "h2":
            segments.append([c])
        elif segments:
            segments[-1].append(c)
        else:
            opener.append(c)
    return opener, segments


def take_play_panel(mod_id, nodes_lists, soup):
    """Find the module's play-first panel, detach it (with its 'Try this' and
    'What to notice' notes) and leave a pointer behind."""
    key = PLAY_PANEL.get(mod_id)
    if not key:
        return []
    for nodes in nodes_lists:
        for i, c in enumerate(nodes):
            if not isinstance(c, Tag) or "chart-panel" not in c.get("class", []):
                continue
            hit = (c.find("canvas", id=key) is not None) or c.get_text(" ", strip=True).startswith(key)
            if not hit:
                continue
            take = [c]
            j = i - 1
            if j >= 0 and isinstance(nodes[j], Tag) and nodes[j].name == "p" and \
                    nodes[j].get_text(" ", strip=True).startswith("Try this"):
                take.insert(0, nodes[j])
            k = i + 1
            while k < len(nodes) and isinstance(nodes[k], Tag) and nodes[k].name == "p" and \
                    ("callout-try" in nodes[k].get("class", []) or
                     nodes[k].get_text(" ", strip=True).startswith("What to notice")):
                take.append(nodes[k])
                k += 1
            pointer = soup.new_tag("p")
            pointer["class"] = ["moved-widget"]
            # engage.js moves the live demo in right after this caption when the lesson is shown.
            pointer.append("The demo from the start of this module, here so you can try this idea on it.")
            c["class"] = c.get("class", []) + ["play-first"]
            first = nodes.index(take[0])
            for t in take:
                nodes.remove(t)
            nodes.insert(first, pointer)
            return [t.extract() for t in take]
    raise SystemExit(f"play panel {key!r} not found in {mod_id}")


def seg_title(seg, fallback):
    for c in seg:
        if c.name == "h2":
            return latex_to_text(c.get_text(" ", strip=True))
        h = c.find("h2") if isinstance(c, Tag) else None
        if h:
            return latex_to_text(h.get_text(" ", strip=True))
    return fallback


def split_deep(deep: Tag):
    kids = tag_children(deep)
    drop_classes = {"deep-kicker", "deep-title", "deep-dek", "chapter-map"}
    body = []
    for c in kids:
        cls = set(c.get("class", []))
        if cls & drop_classes:
            continue
        if c.name == "p" and "lead-in" in cls and c.get_text(" ", strip=True).startswith("Second pass"):
            continue
        body.append(c)
    lessons, cur, title = [], [], None
    for c in body:
        is_numbered = c.name == "h3" and c.get("data-lesson-break") == "true"
        if is_numbered:
            if cur:
                lessons.append((title, cur))
            cur, title = [c], strip_number(latex_to_text(c.get_text(" ", strip=True)))
        else:
            cur.append(c)
    if cur:
        lessons.append((title, cur))
    if lessons and lessons[0][0] is None and len(lessons) > 1:
        # material before the first numbered heading joins the first lesson
        t, first = lessons[1]
        lessons[1] = (t, lessons[0][1] + first)
        lessons = lessons[1:]
    return lessons


# Lessons still too long after merging, split at a natural seam. Each entry moves
# the block from the node whose text starts with `start` up to (not including) the
# node starting with `end` (or to the end of the lesson) into a new lesson placed
# straight after it.
SPLITS = {
    ("mod-binomial", "Build the formula from one small case"): (
        "Put the pieces together", None, "Put the pieces together: the full Binomial formula"),
    ("mod-f3", "Variance: spread cannot be measured by ordinary signed distance"): (
        "Standard deviation: put the spread back in original units",
        "Why \u201caverage distance from the mean\u201d fails",
        "Standard deviation: put the spread back in original units"),
    ("mod-binomial", "Put the pieces together: the full Binomial formula"): (
        "Probability of one arrangement \u00d7 number of arrangements", None,
        "Probability of one arrangement \u00d7 number of arrangements"),
    ("mod-f4", "Marginal probability: add every route that gives the value you care about"): (
        "Marginal probability means", None,
        "Marginal probability means \u201ckeep this variable, sum away the other one\u201d"),
    ("mod-multinomial", "Start here"): (
        "Try this. Click A, B, C or D", "Use Multinomial when the question",
        "Build the Multinomial from one trial upward"),
    ("mod-dirichlet", "Dirichlet + Multinomial: the conjugate update"): (
        "Derive conjugacy with the Multinomial", None, "Derive conjugacy with the Multinomial"),
    ("mod-gaussian", "Why the Gaussian appears so often"): (
        "Analogy \u00b7 Adding dice until a bell appears", None,
        "Adding many small effects: how fast the bell appears"),
    ("mod-gaussian", "Learning \u03bc and \u03c3 from data"): (
        "Maximum likelihood estimate of", None,
        "Maximum likelihood estimate of \u03bc: why the sample mean wins"),
    ("mod-gaussian", "A Gaussian prior for an unknown Gaussian mean"): (
        "Gaussian\u2013Gaussian conjugacy for an unknown mean", None,
        "Gaussian\u2013Gaussian conjugacy for an unknown mean"),
}


def apply_splits(mod_id, lesson_nodes):
    out = []
    queue = list(lesson_nodes)
    used = set()
    while queue:
        title, nodes = queue.pop(0)
        rule = SPLITS.get((mod_id, title))
        if rule is None or (mod_id, title) in used:
            out.append((title, nodes))
            continue
        used.add((mod_id, title))
        start, end, new_title = rule
        text = [n.get_text(" ", strip=True) if isinstance(n, Tag) else "" for n in nodes]
        i = next((k for k, t in enumerate(text) if t.startswith(start)), None)
        if i is None:
            raise SystemExit(f"{mod_id}: split marker {start!r} not found in {title!r}")
        j = len(nodes) if end is None else next((k for k, t in enumerate(text) if k > i and t.startswith(end)), None)
        if j is None:
            raise SystemExit(f"{mod_id}: split end {end!r} not found in {title!r}")
        out.append((title, nodes[:i] + nodes[j:]))
        queue.insert(0, (new_title, nodes[i:j]))   # a new lesson may itself be split
    missing = [key for key in SPLITS if key[0] == mod_id and key not in used]
    if missing:
        raise SystemExit(f"{mod_id}: split rules matched no lesson: {missing}")
    return out


def fold_derivations(nodes):
    """In core lessons, keep a maths studio's question and mental model visible and fold
    its numbered derivation steps, so the main thread stays short. Optional lessons
    keep them open: there the derivation is the point."""
    for node in nodes:
        if not isinstance(node, Tag):
            continue
        studios = ([node] if "prereq-studio-v10" in node.get("class", []) else []) + node.select("section.prereq-studio-v10")
        for sec in studios:
            first = sec.find("h4")
            if first is None or first.find_parent("details") is not None:
                continue
            steps = [first] + [x for x in first.find_next_siblings() if isinstance(x, Tag)]
            n_steps = sum(1 for x in steps if x.name == "h4")
            maker = BeautifulSoup("", "html.parser")
            det = maker.new_tag("details", attrs={"class": "studio-fold"})
            summ = maker.new_tag("summary")
            summ.string = f"Show the step-by-step derivation ({n_steps} steps, optional)"
            det.append(summ)
            first.insert_before(det)
            for x in steps:
                det.append(x.extract())


def fragment_html(nodes):
    return "\n".join(str(n) for n in nodes)


def main():
    raw = ORIGINAL.read_text(encoding="utf-8")
    head = raw[: raw.index("<body")]
    styles = re.findall(r"<style\b([^>]*)>(.*?)</style>", head + raw[raw.index("<body"):], re.S)
    scripts = re.findall(r"<script\b[^>]*>(.*?)</script>", raw, re.S)

    (SRC / "styles").mkdir(parents=True, exist_ok=True)
    (SRC / "scripts").mkdir(parents=True, exist_ok=True)
    css_parts = ["/* Guide styles, merged from the original page's style blocks in their\n   original cascade order. New-layout styles live in engage.css. */\n"]
    # `.chart-readout div span` also matched KaTeX's internal spans and set them to
    # display:block, which broke every formula inside a readout label. Target only
    # the label span itself.
    readout_old, readout_new = ".chart-readout div span", ".chart-readout > div > span"
    if not any(readout_old in css for _, css in styles):
        raise SystemExit("readout CSS patch: selector not found")
    styles = [(a, css.replace(readout_old, readout_new)) for a, css in styles]
    for i, (attrs, css) in enumerate(styles):
        css_parts.append(f"\n/* ---- block {i + 1:02d} ---- */\n{css.strip()}\n")
    (SRC / "styles" / "guide.css").write_text("".join(css_parts), encoding="utf-8")
    js_parts = ["/* Guide runtime (charts, quizzes, scoring, repair panels), merged from the\n   original page's scripts in their original order. The engagement layer\n   (lessons, home, reviews, streaks) lives in engage.js. */\n"]
    ready_old = "  updateGameHUD();\n  showModule('mod-welcome');\n});"
    ready_new = ("  updateGameHUD();\n  showModule('mod-welcome');\n"
                 "  // The engagement layer (engage.js) waits for this before routing and resuming.\n"
                 "  document.dispatchEvent(new Event('guide:ready'));\n});")
    # Typeset maths one lesson at a time. The original typeset a whole module on
    # first open; with every lesson of a module in the page, that grew the DOM by
    # 10-17k nodes per module visited and crashed the tab after a long session.
    math_patches = [
        ("""    const active=document.querySelector('.module.active');
    if(active && typeof window.renderDynamicMath==='function'){ window.renderDynamicMath(active); active.dataset.mathRenderedV33='true'; }""",
         """    const mod=document.querySelector('.module.active');
    const targets=!mod?[]:(mod.querySelector(':scope > .lesson')?Array.from(mod.querySelectorAll(':scope > .lesson:not([hidden])')):[mod]);
    targets.forEach(active=>{ if(typeof window.renderDynamicMath==='function'){ window.renderDynamicMath(active); active.dataset.mathRenderedV33='true'; } });"""),
        ("""  function renderModuleMath(module){
    if(!module || module.dataset.mathRenderedV33==='true') return;
    try{
      if(typeof window.renderMathInElement==='function'){
        window.renderMathInElement(module,mathOpts);
        module.dataset.mathRenderedV33='true';
      }else if(typeof window.renderDynamicMath==='function'){
        window.renderDynamicMath(module);
        module.dataset.mathRenderedV33='fallback';
      }
    }catch(err){ console.error('Module math render failed:',err); }
  }""",
         """  function renderModuleMath(module){
    if(!module) return;
    const targets=module.querySelector(':scope > .lesson')
      ? Array.from(module.querySelectorAll(':scope > .lesson:not([hidden])'))
      : [module];
    targets.forEach(node=>{
      if(node.dataset.mathRenderedV33==='true') return;
      try{
        if(typeof window.renderMathInElement==='function'){
          // renderDynamicMath also upgrades any offline fallback shown before KaTeX arrived.
          if(typeof window.renderDynamicMath==='function') window.renderDynamicMath(node);
          else window.renderMathInElement(node,mathOpts);
          node.dataset.mathRenderedV33='true';
        }else if(typeof window.renderDynamicMath==='function'){
          window.renderDynamicMath(node);
          node.dataset.mathRenderedV33='fallback';
        }
      }catch(err){ console.error('Lesson math render failed:',err); }
    });
  }
  window.renderLessonMath=renderModuleMath;"""),
    ]
    applied = 0
    for i, js in enumerate(scripts):
        if ready_old in js:
            js = js.replace(ready_old, ready_new, 1)
        for old_js, new_js in math_patches:
            if old_js in js:
                js = js.replace(old_js, new_js, 1)
                applied += 1
        scripts[i] = js
    if applied != len(math_patches):
        raise SystemExit(f"runtime maths patch applied {applied} of {len(math_patches)} times")
    for i, js in enumerate(scripts):
        js_parts.append(f"\n/* ---- part {i + 1:02d} ---- */\n;{js.strip()}\n")
    (SRC / "scripts" / "guide-runtime.js").write_text("".join(js_parts), encoding="utf-8")

    body_html = raw[raw.index("<body"):]
    body_html = re.sub(r"<script\b.*?</script>", "", body_html, flags=re.S)
    soup = BeautifulSoup(body_html, "html.parser")
    for c in soup.find_all(string=lambda t: isinstance(t, Comment)):
        c.extract()

    content_dir = SRC / "content"
    if content_dir.exists():
        for p in sorted(content_dir.rglob("*"), reverse=True):
            if p.is_file() and p.name != "home.html":
                p.unlink()
    content_dir.mkdir(parents=True, exist_ok=True)

    # ---- Skills page: the detailed dashboard and the old sidebar scoreboard.
    welcome = soup.find("section", id="mod-welcome")
    dash_anchor = welcome.find(id="dashboardCourseMastery")
    dash = dash_anchor
    while dash.parent is not None and not dash.find(id="masteryTopicGrid"):
        dash = dash.parent
    # climb to the card that also holds the heading "Your mastery dashboard"
    while dash.parent is not welcome and not dash.find("h3", string=re.compile("mastery dashboard")):
        dash = dash.parent
    hud = soup.select_one(".game-hud")
    # "Streak" now means days of practice (sidebar and home). This counter is
    # first-try correct answers in a row, so name it that.
    for span in hud.select(".game-stat > span"):
        label = span.get_text(strip=True)
        if label == "Current streak":
            span.string = "Correct in a row"
        elif label == "Best streak":
            span.string = "Best run of correct answers"
    # The old "N of 19 stops explored" bar counted module visits; lesson progress now
    # lives in the sidebar ring, so the bar is dropped (updateProgressUI is null-safe).
    skills_html = (
        '<div class="eyebrow">Your progress</div>\n<h1>Your skills</h1>\n'
        '<p class="lede">Every scored question adds evidence to one of 21 skills. '
        'Misses lower a skill only a little, and answering later questions or reviews '
        'rebuilds it. This page is for when you want the detail; the sidebar shows '
        'the essentials.</p>\n'
        '<div class="skills-legacy-hud">\n' + str(hud) + "\n</div>\n"
        + str(dash)
    )
    (content_dir / "skills.html").write_text(skills_html, encoding="utf-8")

    # ---- Body elements outside the app shell (e.g. reward toast) are kept.
    extras = [str(c) for c in soup.body.children if isinstance(c, Tag)
              and c.get("id") not in ("navToggle",) and "app" not in c.get("class", [])
              and c.name not in ("style", "script")]   # styles are merged into guide.css, scripts into the runtime
    (content_dir / "_page-extras.html").write_text("\n".join(extras), encoding="utf-8")

    registry = []
    report = []
    for mod_id, label, group, kind, badge, optional_rx in MODULES:
        sec = soup.find("section", id=mod_id)
        clean_fragment(sec, soup)
        for nav in sec.select(".module-nav"):
            nav.decompose()
        mdir = content_dir / mod_id
        mdir.mkdir(exist_ok=True)
        classes = [c for c in sec.get("class", []) if c not in ("module", "active")]
        lessons = []
        kids = tag_children(sec)
        if mod_id == "mod-math-tools":
            intro, tools = [], []
            for c in kids:
                if c.name == "section" and "math-tool-section" in c.get("class", []):
                    h = c.find("h2")
                    tools.append((latex_to_text(h.get_text(" ", strip=True)) if h else c["id"], [c]))
                elif tools:
                    tools[-1][1].append(c)
                else:
                    intro.append(c)
            if tools:
                tools[0] = (tools[0][0], intro + tools[0][1])
            lesson_nodes = tools
        elif mod_id in ("mod-examples", "mod-practice", "mod-glossary"):
            h1 = sec.find("h1")
            lesson_nodes = [(h1.get_text(" ", strip=True) if h1 else label, kids)]
        else:
            deep = sec.find("div", class_="deep-dive", recursive=False)
            pre = [c for c in kids if c is not deep and (deep is None or kids.index(c) < kids.index(deep))]
            opener, segments = split_first_pass(pre)
            deep_lessons = split_deep(deep) if deep is not None else []
            pairs = PAIRS.get(mod_id, [None] * len(segments))
            if len(pairs) != len(segments):
                raise SystemExit(f"{mod_id}: {len(segments)} first-pass sections but {len(pairs)} pairings")
            play = take_play_panel(mod_id, [opener] + segments + [n for _, n in deep_lessons], soup)
            merged_into = {}
            standalone_after = {}  # deep index (or -1) -> list of standalone segments
            anchor = -1
            for seg, target in zip(segments, pairs):
                title = strip_number(seg_title(seg, label))
                if target == "opener":
                    opener += seg
                elif isinstance(target, int):
                    merged_into.setdefault(target, []).append((title, seg))
                    anchor = max(anchor, target)
                else:
                    standalone_after.setdefault(anchor, []).append((title, seg))
            start_nodes = opener + play
            lesson_nodes = [("Start here", start_nodes)]
            for t, seg in standalone_after.get(-1, []):
                lesson_nodes.append((t, seg))
            for d, (dtitle, dnodes) in enumerate(deep_lessons):
                intro_parts = merged_into.get(d, [])
                title = intro_parts[-1][0] if len(intro_parts) > 1 and mod_id == "mod-f4" else (
                    intro_parts[0][0] if intro_parts else dtitle)
                nodes = [n for _, seg in intro_parts for n in seg] + dnodes
                lesson_nodes.append((title, nodes))
                for t, seg in standalone_after.get(d, []):
                    lesson_nodes.append((t, seg))
            unknown = set(merged_into) - set(range(len(deep_lessons)))
            if unknown:
                raise SystemExit(f"{mod_id}: pairing points at missing deep lessons {unknown}")
        lesson_nodes = apply_splits(mod_id, lesson_nodes)
        for i, (title, nodes) in enumerate(lesson_nodes, 1):
            title = title or label
            slug = f"{i:02d}-{slugify(title)}"
            optional = i > 1 and any(re.search(rx, title) for rx in optional_rx)
            if not optional:
                fold_derivations(nodes)
            (mdir / f"{slug}.html").write_text(fragment_html(nodes), encoding="utf-8")
            w = sum(words(n) for n in nodes)
            lessons.append({"file": f"{slug}.html", "title": title, "optional": optional})
            report.append(f"{mod_id:16s} {i:2d} {'OPT ' if optional else 'core'} {w:6d}w  {title[:80]}")
        if mod_id == "mod-together":
            n = len(lessons) + 1
            slug = f"{n:02d}-game-name-that-distribution"
            (mdir / f"{slug}.html").write_text(
                '<h2>Game: name that distribution</h2>\n'
                '<p class="lede">You have met six distributions. Can you spot each one in the wild? '
                'Read each situation, decide what is random and what values it can take, then pick.</p>\n'
                '<div class="match-game-slot"></div>\n', encoding="utf-8")
            lessons.append({"file": f"{slug}.html", "title": "Game: name that distribution", "optional": False})
            report.append(f"{mod_id:16s} {n:2d} core  (game)  Game: name that distribution")
        registry.append({"id": mod_id, "label": label, "group": group, "kind": kind,
                         "badge": badge, "classes": classes, "lessons": lessons})

    unused = [old for old, n in TEXT_FIX_HITS.items() if n == 0]
    if unused:
        raise SystemExit("TEXT_FIXES entries that matched nothing: " + "; ".join(unused))
    (SRC / "modules.json").write_text(json.dumps(registry, indent=2, ensure_ascii=False), encoding="utf-8")
    (ROOT / "tools" / "migration-report.txt").write_text("\n".join(report), encoding="utf-8")
    print("\n".join(report))


if __name__ == "__main__":
    main()
