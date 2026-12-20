import re

f = 'src/styles.css'
s = open(f, encoding='utf-8').read()

start = s.index("/* ---------- RTL: only the physical rules need a mirror ---------- */")
end = s.index("/* ---------- stage B: detail pages ---------- */")
new_block = """/* ---------- RTL ----------
 * The stylesheet is written in logical properties (inline-start / inline-end), so a
 * mirrored page needs almost nothing here: only what is physical by nature, a slide
 * that has to leave by the other edge, charts whose time axis runs the other way, and
 * the icons that carry a direction. */
[dir='rtl'] .drawer {
  transform: translateX(102%);
}

[dir='rtl'] .drawer.open {
  transform: translateX(0);
}

"""
s = s[:start] + new_block + s[end:]

# the "keep LTR data" rule: unicode-bidi plaintext on table cells is right, but the
# cells also need their alignment to follow the language (already handled by logical
# text-align), so leave it as it is.

open(f, 'w', encoding='utf-8').write(s)
print('ok')
