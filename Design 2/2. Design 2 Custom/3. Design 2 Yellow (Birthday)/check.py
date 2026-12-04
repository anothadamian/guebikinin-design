from pathlib import Path
import re

root = Path(__file__).resolve().parent
html = (root / 'dist/index.html').read_text()
js = (root / 'public/legacy.js').read_text()
assert 'Happy Birthday</span><em class="title-line">Naya' in html
assert '<html lang="en">' in html and '12 September' in html
cards = re.findall(r'<button class="memory-card .*?</button>', html, re.S)
assert len(cards) == 5
assert 'postcard-photo" src="assets/ken-naya-couple.jpg"' in html
assert "content: 'bestie ♡'" in (root / 'app/globals.css').read_text()
assert len(list((root / 'public/assets').glob('*.mp3'))) == 3
assert "pinValue === '1234'" in js and 'PIN demo: 1234' in html
size = int(re.search(r'const size = (\d+)', js)[1])
cells = {}
words = re.findall(r"word: '([A-Z]+)', row: (\d+), col: (\d+), dr: (-?\d+), dc: (-?\d+)", js)
assert {w[0] for w in words} == {'MIDNIGHT', 'UNFORGETTABLE', 'BELOVED'}
for word, row, col, dr, dc in words:
    for i, letter in enumerate(word):
        point = int(row) + i * int(dr), int(col) + i * int(dc)
        assert all(0 <= n < size for n in point)
        assert cells.setdefault(point, letter) == letter, 'Word placements conflict'
for text in (html, js, (root / 'app/page.jsx').read_text(), (root / 'app/globals.css').read_text()):
    assert not re.search(r'dlynn|billie eilish|2709|kuliner', text, re.I)
    for asset in set(re.findall(r'assets/[\w.-]+', text)):
        assert (root / 'public' / asset).is_file(), asset
print('Yellow demo content, puzzle placements and local assets: OK')
