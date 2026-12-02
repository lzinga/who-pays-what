#!/usr/bin/env python3
"""Inline every CSS and JS file into one self-contained HTML file (dist/index.html).

GitHub Pages serves the repo as-is; this is only for places that need a single file.
Usage: python3 tools/build_single.py
"""
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'index.html').read_text()
css = re.findall(r'<link rel="stylesheet" href="(css/[^"]+)">', html)
js = re.findall(r'<script defer src="(js/[^"]+)"></script>', html)
for c in css: html = html.replace(f'<link rel="stylesheet" href="{c}">\n', '')
for j in js: html = html.replace(f'<script defer src="{j}"></script>\n', '')
style = '<style>\n' + '\n'.join((root / c).read_text() for c in css) + '</style>\n'
# classic scripts share one global scope, so joining them in order keeps behaviour identical
script = '<script>\n(() => {\n' + '\n'.join((root / j).read_text() for j in js) + '})();\n</script>\n'
html = html.replace('</head>', style + '</head>').replace('</body>', script + '</body>')
out = root / 'dist' / 'index.html'; out.parent.mkdir(exist_ok=True); out.write_text(html)
print(f'wrote {out} ({len(html):,} bytes)')
