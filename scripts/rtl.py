import re

f = 'src/styles.css'
s = open(f, encoding='utf-8').read()

# ---------- 1. physical box properties -> logical ----------
pairs = [
    ('text-align: left', 'text-align: start'),
    ('text-align: right', 'text-align: end'),
    ('margin-left:', 'margin-inline-start:'),
    ('margin-right:', 'margin-inline-end:'),
    ('padding-left:', 'padding-inline-start:'),
    ('padding-right:', 'padding-inline-end:'),
    ('border-left:', 'border-inline-start:'),
    ('border-right:', 'border-inline-end:'),
]
for a, b in pairs:
    s = s.replace(a, b)

# ---------- 2. single-side positioning ----------
s = s.replace("""  position: absolute;
  right: 0;
  pointer-events: none;""", """  position: absolute;
  inset-inline-end: 0;
  pointer-events: none;""")

s = s.replace("""  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;""", """  position: absolute;
  top: 3px;
  inset-inline-start: 3px;
  width: 18px;""")

s = s.replace("""  position: fixed;
  top: 0;
  right: 0;
  height: 100vh;""", """  position: fixed;
  top: 0;
  inset-inline-end: 0;
  height: 100vh;""")

s = s.replace(""".search-pop {
  position: absolute;
  top: 46px;
  left: 0;
  right: 0;""", """.search-pop {
  position: absolute;
  top: 46px;
  inset-inline: 0;""")

s = s.replace(""".pop-wrap { position: absolute; top: 44px; right: 0; z-index: 60; }""",
              """.pop-wrap { position: absolute; top: 44px; inset-inline-end: 0; z-index: 60; }""")

s = s.replace(""".badge {
  position: absolute; top: 3px; right: 3px;""", """.badge {
  position: absolute; top: 3px; inset-inline-end: 3px;""")

s = s.replace(""".bar-tip { left: 50%; transform: translate(-50%, -100%); }
.hero-bar:nth-last-child(-n + 2) .bar-tip { left: auto; right: 0; transform: translateY(-100%); }""",
""".bar-tip { inset-inline-start: 50%; transform: translate(-50%, -100%); }
.hero-bar:nth-last-child(-n + 2) .bar-tip { inset-inline-start: auto; inset-inline-end: 0; transform: translateY(-100%); }""")

s = s.replace("""    position: absolute;
    top: 10px;
    right: 10px;
    width: 30px;""", """    position: absolute;
    top: 10px;
    inset-inline-end: 10px;
    width: 30px;""")

s = s.replace("""  position: fixed; left: 0; right: 0; bottom: 0;""", """  position: fixed; inset-inline: 0; bottom: 0;""")
s = s.replace("""  .pop-wrap { position: fixed; top: 62px; right: 12px; }""",
              """  .pop-wrap { position: fixed; top: 62px; inset-inline-end: 12px; }""")
s = s.replace("""    display: flex; position: absolute; left: 12px; right: 12px; top: 10px; z-index: 58;""",
              """    display: flex; position: absolute; inset-inline: 12px; top: 10px; z-index: 58;""")
s = s.replace("""  position: absolute; width: 620px; height: 620px; right: -180px; top: -220px; border-radius: 50%;""",
              """  position: absolute; width: 620px; height: 620px; inset-inline-end: -180px; top: -220px; border-radius: 50%;""")
s = s.replace("""  .signin-blob { width: 420px; height: 420px; right: -160px; top: -160px; }""",
              """  .signin-blob { width: 420px; height: 420px; inset-inline-end: -160px; top: -160px; }""")

# ---------- 3. drop the RTL overrides that are now redundant ----------
drop_blocks = [
"""/* ---------- RTL: only the physical rules need a mirror ---------- */

[dir='rtl'] .nav-item,
[dir='rtl'] .notif,
[dir='rtl'] .search-pop button {
  text-align: start;
}

[dir='rtl'] .nav-badge,
[dir='rtl'] .activity-when,
[dir='rtl'] .notif-when {
  margin-inline-start: auto;
  margin-inline-end: 0;
}

[dir='rtl'] .pop-wrap {
  right: auto;
  left: 0;
}

[dir='rtl'] .badge {
  right: auto;
  left: 3px;
}

[dir='rtl'] .timeline {
  padding-inline-start: var(--sp-4);
  padding-inline-end: 0;
}

[dir='rtl'] .row-actions,
[dir='rtl'] .pagination {
  flex-direction: row-reverse;
}

[dir='rtl'] .sidebar {
  text-align: start;
}

[dir='rtl'] .cmdk-hint {
  margin-inline-start: auto;
  margin-inline-end: 0;
}
""",
]
for b in drop_blocks:
    if b in s:
        s = s.replace(b, """/* ---------- RTL ----------
 * The stylesheet is written in logical properties (inline-start / inline-end), so a
 * mirrored page needs almost nothing here: only the pieces that are physical by
 * nature, a slide that has to come from the other edge, charts whose time axis has
 * to run the other way, and icons that carry a direction. */
""")
    else:
        print('MISS block')

# ---------- 4. new RTL rules ----------
s += """

/* A drawer that hides itself off the right edge in English has to leave by the left
 * edge in Arabic, so the slide is the one transform that flips with the language. */
[dir='rtl'] .drawer {
  transform: translateX(102%);
}

[dir='rtl'] .drawer.open {
  transform: translateX(0);
}

/* Charts: time runs right to left in Arabic. The whole plot mirrors, and every label
 * inside it flips back around its own centre so the text stays readable. */
[dir='rtl'] .chart-svg {
  transform: scaleX(-1);
}

[dir='rtl'] .chart-svg text,
[dir='rtl'] .chart-svg .axis,
[dir='rtl'] .chart-svg .bar-value {
  transform: scaleX(-1);
  transform-box: fill-box;
  transform-origin: center;
}

/* Icons that point somewhere: chevrons, arrows, the external-link mark. */
[dir='rtl'] .dir-icon,
[dir='rtl'] .pager svg,
[dir='rtl'] .breadcrumbs svg,
[dir='rtl'] .collapse-btn svg,
[dir='rtl'] .sidebar-link svg,
[dir='rtl'] .segmented svg {
  transform: scaleX(-1);
}

/* The scrollbar belongs on the left when the page reads right to left. */
[dir='rtl'] html,
[dir='rtl'] body,
[dir='rtl'] .main,
[dir='rtl'] .pop,
[dir='rtl'] .drawer {
  direction: rtl;
}

/* Arabic sets a little taller and wider than the Latin it replaces, so the places that
 * were tuned to the pixel get room rather than a clipped word. */
[dir='rtl'] body {
  letter-spacing: 0;
}

[dir='rtl'] .page-title,
[dir='rtl'] .story-figure,
[dir='rtl'] .stat-value {
  letter-spacing: 0;
}

[dir='rtl'] .nav-text,
[dir='rtl'] .btn,
[dir='rtl'] .chip {
  letter-spacing: 0;
}

/* Monospace runs (order ids, invoice numbers) keep their Latin order inside Arabic. */
[dir='rtl'] .mono,
[dir='rtl'] .id-chip,
[dir='rtl'] .nav-badge {
  direction: ltr;
  unicode-bidi: isolate;
}

[dir='rtl'] .num,
[dir='rtl'] .stat-value,
[dir='rtl'] td.num,
[dir='rtl'] th.num {
  font-variant-numeric: tabular-nums;
}

/* Numbers and money inside Arabic text: the glyphs stay in their own run. */
[dir='rtl'] .money,
[dir='rtl'] .amount {
  unicode-bidi: isolate;
}
"""

open(f, 'w', encoding='utf-8').write(s)
print('css written', len(s))
