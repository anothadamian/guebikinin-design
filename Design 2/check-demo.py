from pathlib import Path
import re

root = Path(__file__).resolve().parent
variants = sorted(root.glob('[1-3]. *'))
assert len(variants) == 3
for repo, scenes, cards in zip(variants, ('intro game reflex puzzle pin story', 'intro game puzzle pin story', 'intro game picnic maze reflex puzzle pin story'), (4, 4, 5), strict=True):
    html = (repo / 'dist/index.html').read_text()
    js = (repo / 'public/legacy.js').read_text()
    assert "pinValue === '1234'" in js, repo.name
    assert 'Naya' in html and 'Ken' in html and '1234' in html, repo.name
    assert re.findall(r"'([^']+)'", re.search(r'const sections = \[(.*?)\]', js)[1]) == scenes.split(), repo.name
    assert html.count('class="memory-card tilt-') == cards, repo.name
    legacy = repo / 'dist/script.js'
    if legacy.exists():
        assert "pinValue === '1234'" in legacy.read_text(), legacy
    assert not (repo / 'public/customer').exists(), repo.name
    for directory in ('app', 'dist', 'public'):
        for file in (repo / directory).rglob('*'):
            assert not re.search(r'^(?:eis|eva)-|^(?:soft|you|streetcar|sunflower|stop-crying-your-heart-out)\.mp3$', file.name, re.I), file
            if file.suffix not in {'.html', '.js', '.jsx', '.css'}:
                continue
            text = file.read_text()
            assert not re.search(r'\b(?:eis|eva|evanatasha|gogo|afriena|gofel|dlynn)\b', text, re.I), file
            for asset in set(re.findall(r'assets/[\w.-]+\.(?:png|webp|jpe?g|mp3)', text)):
                asset_root = repo / ('dist' if directory == 'dist' and legacy.exists() else 'public')
                assert (asset_root / asset).is_file(), (file, asset)
    print(f'OK {repo.name}')
