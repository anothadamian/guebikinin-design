from pathlib import Path
import re

root = Path(__file__).resolve().parent
repos = sorted(root.glob('[1-2]. *'))
assert len(repos) == 2
reference = next((root.parent / 'Design 1').glob('*/1. Design 1 Pink*/public'))
for repo, count in zip(repos, (1, 5), strict=True):
    metadata = (repo / 'app/layout.tsx').read_text()
    assert 'Naya' in metadata and 'Ken' in metadata, repo.name
    for folder in ('app', 'legacy'):
        for file in (repo / folder).glob('*'):
            if file.suffix not in {'.ts', '.tsx', '.mjs', '.js', '.html', '.css'}:
                continue
            text = file.read_text()
            assert not re.search(r'\b(?:Nadira|Nad|Aya|Sharon|Clement)\b|(?:wa\.me/|/)(?:60)\d{8,11}\b', text, re.I), file
            for asset in set(re.findall(r'/(?:photos|music)/[\w.-]+\.(?:jpe?g|mp3)', text)):
                assert (repo / 'public' / asset.lstrip('/')).is_file(), (file, asset)
    photos = list((repo / 'public/photos').iterdir())
    assert len(photos) == count, repo.name
    for photo in photos:
        assert photo.read_bytes() == (reference / 'memories' / photo.name).read_bytes(), photo
    tracks = list((repo / 'public/music').iterdir())
    assert len(tracks) == 1, repo.name
    assert tracks[0].read_bytes() == (reference / 'music' / tracks[0].name).read_bytes(), tracks[0]
    print(f'OK {repo.name}')
