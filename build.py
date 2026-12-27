"""Build a self-contained, offline HTML from this repository with Python 3."""
import base64
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CAMPUS = ROOT / "campus"


def encode(path):
    return base64.b64encode(path.read_bytes()).decode('ascii')


def data_url(path):
    kind = 'jpeg' if path.suffix == '.jpg' else 'png'
    return f'data:image/{kind};base64,{encode(path)}'


def script(match):
    path = ROOT / match[1]
    js = path.read_text(encoding='utf-8')
    if '</script' in js.lower():
        raise ValueError(f"Escape closing script tag in {path}")
    return f'<script data-file="{match[1]}">\n{js}\n</script>\n'


def bundle():
    doc = (ROOT / "index.html").read_text(encoding='utf-8')
    # Keep the copyright and asset notices with the standalone download.
    notices = '\n'.join((ROOT / name).read_text(encoding='utf-8')
                        for name in ('LICENSE', 'THIRD_PARTY.md'))
    doc = doc.replace('</body>', f'<template id="notices"><pre>{html.escape(notices)}</pre></template>\n</body>')
    css = (ROOT / "src/style.css").read_text(encoding='utf-8')
    css = re.sub(r'url\("\.\./([\w./-]+)"\)', lambda m: 'url("' + data_url(ROOT / m[1]) + '")', css)
    doc = doc.replace('<link rel="stylesheet" href="src/style.css">', f'<style>{css}</style>')
    for name in ('annual', 'doubles'):
        doc = doc.replace(f'<link rel="stylesheet" href="src/{name}.css">',
                          f"<style>{(ROOT / 'src' / (name + '.css')).read_text(encoding='utf-8')}</style>")
    doc = re.sub(r'<script src="([\w./-]+\.js)"></script>', script, doc)
    doc = doc.replace('src="art/cycles.png"', 'src="' + data_url(ROOT / "art/cycles.png") + '"')
    data = {p.relative_to(CAMPUS).with_suffix('').as_posix(): encode(p)
            for p in sorted(CAMPUS.rglob('*'))
            if p.suffix in ('.bin', '.jpg') and p.name != 'arrival.jpg'}
    assert doc.count('const ASSETS={}') == 1
    return doc.replace('const ASSETS={}', 'const ASSETS=' + json.dumps(data, separators=(',', ':')) + ';')


if __name__ == '__main__':
    out = ROOT / "build/tsinghua-spirits-v9.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(bundle(), encoding='utf-8')
    print(f"{out} ({out.stat().st_size:,} bytes)")
