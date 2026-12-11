#!/usr/bin/env python3
"""Rakit index.html (versi server pindotutuko.id) dari src/shell.html + src/data.js + src/app.js.
Jalankan: python3 build.py  →  index.html
"""
from pathlib import Path

root = Path(__file__).parent
shell = (root / 'src/shell.html').read_text(encoding='utf-8')
data = (root / 'src/data.js').read_text(encoding='utf-8')
app = (root / 'src/app.js').read_text(encoding='utf-8')
ilus = (root / 'src/ilus.js').read_text(encoding='utf-8')
script = '<script>\n{\n' + data + '\n' + ilus + '\n' + app + '\n}\n</script>'
import base64
hero = 'data:image/jpeg;base64,' + base64.b64encode((root / 'src/hero.jpg').read_bytes()).decode()
shell = shell.replace('__HERO__', hero)
out = shell.replace('<!--APP_SCRIPT-->', script)
(root / 'index.html').write_text(out, encoding='utf-8')
print('index.html', len(out), 'bytes')
