"""Line-icon set for the guide: one 24px grid, 1.7px round strokes, currentColor.

Each module's icon draws its idea (a die for outcomes, a bell for the Gaussian),
so the sidebar reads as a set rather than a mix of emoji styles. build.py turns
this into one inline <svg> sprite; each module names its icon in modules.json ("badge").
"""

DOT = 'fill="currentColor" stroke="none"'

ICONS = {
    # Foundations
    "die": f'<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="8.6" cy="8.6" r="1.45" {DOT}/>'
           f'<circle cx="12" cy="12" r="1.45" {DOT}/><circle cx="15.4" cy="15.4" r="1.45" {DOT}/>',
    "measure": '<path d="M3 16h18M3.5 13v6M20.5 13v6M12 14v4"/>'
               f'<path d="M14.4 6.2h4.2L16.5 10z" {DOT}/>',
    "venn": '<circle cx="9" cy="12" r="5.6"/><circle cx="15" cy="12" r="5.6"/>',
    "mapping": f'<circle cx="5" cy="7" r="2.2" {DOT}/><circle cx="5" cy="17" r="2.2" {DOT}/>'
               '<path d="M20 3.5v17M8.5 7h8.5M8.5 17h8.5M14.5 4.5 17 7l-2.5 2.5M14.5 14.5 17 17l-2.5 2.5"/>',
    "cdf": '<path d="M4 4v16h16"/><path d="M6 18.2c4.6 0 5.2-10.4 9.2-11.6 1.6-.5 3.3-.6 4.8-.6"/>',
    "balance": '<path d="M3.5 12.5h17M12 12.5l-3.6 7h7.2z"/><rect x="4.5" y="7.5" width="4.5" height="5"/>'
               '<rect x="16" y="9.5" width="3" height="3"/>',
    "tree": f'<circle cx="4.5" cy="12" r="1.7" {DOT}/><circle cx="12.5" cy="6.5" r="1.7" {DOT}/>'
            f'<circle cx="12.5" cy="17.5" r="1.7" {DOT}/><circle cx="19.8" cy="4" r="1.5" {DOT}/>'
            f'<circle cx="19.8" cy="9" r="1.5" {DOT}/><path d="M4.5 12l8-5.5M4.5 12l8 5.5M12.5 6.5 19.8 4M12.5 6.5l7.3 2.5"/>',
    # Distributions
    "bernoulli": '<path d="M3 20.2h18"/><rect x="5.5" y="7" width="5" height="13.2" rx=".8"/>'
                 '<rect x="13.5" y="13" width="5" height="7.2" rx=".8"/>',
    "binomial": '<path d="M3 20.2h18"/><path stroke-width="2.6" d="M5.2 20v-4M8.6 20v-9M12 20V6.5M15.4 20v-9M18.8 20v-4"/>',
    "beta": '<path d="M3.5 20.5h17M3.5 20.5V17M20.5 20.5V17"/><path d="M3.5 18.5C5.6 18.5 6.3 5.5 9.2 5.5c2.6 0 5 9.8 11.3 13"/>',
    "counts": f'<path d="M3 21h18"/>'
              + "".join(f'<circle cx="{x}" cy="{y}" r="1.55" {DOT}/>'
                        for x, ys in ((6, (18, 14, 10)), (12, (18, 14, 10, 6)), (18, (18, 14)))
                        for y in ys),
    "simplex": f'<path d="M12 3.5 21 19.5H3z"/><circle cx="11.2" cy="14" r="2" {DOT}/>',
    "bell": '<path d="M2.5 21h19"/><path d="M2.5 18c4.4 0 5.6-12.5 9.5-12.5s5.1 12.5 9.5 12.5"/>',
    # Bring it together, reference and practice
    "network": f'<path d="M6.5 6.5 17.5 6.5 12 17.8z"/><circle cx="6.5" cy="6.5" r="2.5" fill="var(--ico-fill,#fff)"/>'
               f'<circle cx="17.5" cy="6.5" r="2.5" fill="var(--ico-fill,#fff)"/><circle cx="12" cy="17.8" r="2.5" fill="var(--ico-fill,#fff)"/>',
    "toolbox": '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V5.5h6V8M3 13h18M10.5 13v2h3v-2"/>',
    "pages": '<path d="M5 7.5v11.8A1.7 1.7 0 0 0 6.7 21H16"/><rect x="8" y="3" width="12" height="15" rx="1.8"/>'
             '<path d="M11 7.5h6M11 10.5h6M11 13.5h3.5"/>',
    "summit": '<path d="M2.8 20.5 9.5 10l3.8 5.6 2.4-3.3 5.5 8.2z"/><path d="M9.5 10V3.5l4.2 1.7-4.2 1.7"/>',
    "book": '<path d="M12 6.4C10 4.9 7 4.5 3.5 5v13.4c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 4.9 12 6.4zM12 6.4v13.5"/>',
    # Interface
    "home": '<path d="M3.8 11.2 12 4l8.2 7.2"/><path d="M6.2 9.4V20h11.6V9.4M10 20v-5.2h4V20"/>',
    "gauge": '<path d="M3.8 17.5a8.2 8.2 0 1 1 16.4 0"/><path d="M12 17.5l4.2-5.2"/>'
             f'<circle cx="12" cy="17.5" r="1.6" {DOT}/><path d="M5.5 11.5l1.4.8M12 6.2v1.6M18.5 11.5l-1.4.8"/>',
    "flame": '<path d="M12 21c3.9 0 6.6-2.6 6.6-6.3 0-3.4-2.3-5.5-3.7-8.2-.5 2.1-1.6 3.4-2.8 4.1.3-3-1-5.6-3.3-7.6.2 3.3-1.6 5.2-3 7-1 1.3-1.8 2.8-1.8 4.7C4 18.4 7.6 21 12 21z"/>',
    "review": '<path d="M19.6 13.2A7.8 7.8 0 1 1 17.4 6.4"/><path d="M19.6 3.6v4.6H15"/>',
    "cap": '<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.6v4.6c1.6 1.4 3.6 2 5.5 2s3.9-.6 5.5-2v-4.6M21.5 9.5v5.3"/>',
    "medal": '<path d="M7.5 3.2 10.6 10M16.5 3.2 13.4 10"/><circle cx="12" cy="15" r="5.6"/>'
             '<path d="m12 12.2.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3z" fill="currentColor" stroke="none"/>',
    "compass": '<circle cx="12" cy="12" r="8.8"/><path d="m15.6 8.4-2.2 5-5 2.2 2.2-5z"/>',
    "lock": '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.6a4 4 0 0 1 8 0v2.9"/>'
            f'<circle cx="12" cy="15.5" r="1.4" {DOT}/>',
    "play": '<circle cx="12" cy="12" r="8.8"/><path d="M10.2 8.6v6.8l5.6-3.4z" fill="currentColor"/>',
    "trophy": '<path d="M8 4h8v5.2a4 4 0 0 1-8 0zM8 6.2H5.2a2.9 2.9 0 0 0 2.9 3.6M16 6.2h2.8a2.9 2.9 0 0 1-2.9 3.6M12 13.2v3.8M8.5 20.5h7M9.8 17h4.4v3.5H9.8z"/>',
    "sparkle": '<path d="m11 3 1.9 5.3L18 10.2l-5.1 1.9L11 17.5l-1.9-5.4L4 10.2l5.1-1.9z"/>'
               '<path d="m18.5 15.5.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
    "forward": '<path d="M4.5 12h14M13 6.2l5.8 5.8-5.8 5.8"/>',
}

def use(name: str, cls: str = "") -> str:
    """Inline markup for one icon."""
    if name not in ICONS:
        raise KeyError(f"unknown icon {name!r}")
    extra = f" {cls}" if cls else ""
    return f'<svg class="ico ico-{name}{extra}" aria-hidden="true" focusable="false"><use href="#i-{name}"/></svg>'


def sprite() -> str:
    """One hidden <svg> holding every icon as a <symbol>."""
    symbols = "".join(
        f'<symbol id="i-{name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" '
        f'stroke-linecap="round" stroke-linejoin="round">{body}</symbol>'
        for name, body in ICONS.items())
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true">{symbols}</svg>'
