from pathlib import Path
import re

root = Path(__file__).resolve().parent
variants = sorted(root.glob('[1-4]. */app'))
assert len(variants) == 4
pink = variants[0].parent / 'public'
for app in variants:
    repo = app.parent
    source = '\n'.join(p.read_text() for p in app.glob('*.ts*'))
    assert re.search(r"(?:password|pin): '1234'", source), repo.name
    assert "'Naya'" in source and "'Ken'" in source, repo.name
    assert not re.search(r'kienan|kinan|naylaa|nopal|putriimut|emilia|/customer/|o25_Tn8BnFM', source, re.I), repo.name
    for path in re.findall(r"['\"](/[\w/.-]+\.(?:mp[34]|jpeg|jpg|webp|png))['\"]", source):
        assert (repo / 'public' / path.lstrip('/')).is_file(), (repo.name, path)
    if app != variants[0]:
        for photo in (repo / 'public/memories').iterdir():
            if photo.suffix in ('.jpg', '.jpeg'):
                assert photo.read_bytes() == (pink / 'memories' / photo.name).read_bytes(), photo
        for track in (repo / 'public/music').glob('*.mp3'):
            assert track.read_bytes() == (pink / 'music' / track.name).read_bytes(), track
        assert not (repo / 'public/customer').exists(), repo.name
    print(f'OK {repo.name}')
