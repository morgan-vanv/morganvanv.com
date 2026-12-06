"""Encodes one My Photos collection: public/photos/<collection>/<name>-{thumb,960,1600}.webp for
every original in a folder.

Give it the collection's id (as in src/shared/constants/photos.const.ts) and a folder of originals
(any common format, as large as you have); each file's name becomes the photo's `file`:

    pip install pillow
    python3 scripts/build-photos.py glacier ~/Pictures/glacier-picks

For each original it:
  - turns it the right way up (EXIF orientation), then converts it to sRGB if it carries another
    colour profile (phones shoot Display P3; dropping the profile without converting dulls the colours);
  - writes three sizes, never larger than the original: a 360x240 thumbnail (centre-cropped to 3:2),
    and the whole photo at up to 960 and up to 1600 on its long edge;
  - keeps each size under a weight budget (BUDGET_KB), encoding a busy photo a little harder until it fits;
  - saves plain webp with **no metadata**: no EXIF (so no GPS position, camera serial or timestamps),
    no XMP, no embedded profile. photos.const.spec.ts checks that, the sizes and the weight of every
    file, and that nothing in public/photos is orphaned.

One-off, like build-media-covers.py: rerun it when a photo changes and commit the webps. Originals
stay out of the repo. Then list the photo in photos.const.ts.
"""
import io
import re
import sys
from pathlib import Path

from PIL import Image, ImageCms, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/photos'
THUMB = (360, 240)
LONG_EDGES = (960, 1600)
QUALITY = {'thumb': 74, 960: 78, 1600: 78}
# The most a file may weigh. A busy photo (foliage, water) that comes out heavier is encoded again a
# little harder until it fits; photos.const.spec.ts holds every committed file to the same numbers.
BUDGET_KB = {'thumb': 30, 960: 180, 1600: 450}
MIN_QUALITY = 58
NAME = re.compile(r'^[a-z0-9]+(-[a-z0-9]+)*$')
SRGB = ImageCms.createProfile('sRGB')


def load(path: Path) -> Image.Image:
    """The photo upright, in sRGB, as bare pixels (nothing of the original file's metadata rides along)."""
    with Image.open(path) as original:
        image = ImageOps.exif_transpose(original)
        profile = image.info.get('icc_profile')
        if image.mode not in ('RGB', 'L'):
            image = image.convert('RGB')
        if profile:
            try:
                image = ImageCms.profileToProfile(image, ImageCms.ImageCmsProfile(io.BytesIO(profile)), SRGB, outputMode='RGB')
            except ImageCms.PyCMSError:
                print(f'note  {path.name}: unreadable colour profile, treated as sRGB')
        image = image.convert('RGB')
        bare = Image.new('RGB', image.size)
        bare.paste(image)
        return bare


def fit(image: Image.Image, long_edge: int) -> Image.Image:
    scale = long_edge / max(image.size)
    if scale >= 1:
        return image
    return image.resize((round(image.width * scale), round(image.height * scale)), Image.Resampling.LANCZOS)


def save(image: Image.Image, path: Path, size: str | int) -> int:
    quality = QUALITY[size]
    while True:
        image.save(path, 'WEBP', quality=quality, method=6, exif=b'', icc_profile=None)
        weight = path.stat().st_size
        if weight <= BUDGET_KB[size] * 1024 or quality <= MIN_QUALITY:
            return weight
        quality -= 4


def main() -> None:
    if len(sys.argv) != 3 or not NAME.match(sys.argv[1]):
        sys.exit(__doc__)
    collection, source = sys.argv[1], Path(sys.argv[2]).expanduser()
    out = OUT / collection
    out.mkdir(parents=True, exist_ok=True)
    total = 0
    for path in sorted(source.iterdir()):
        if path.is_dir() or path.name.startswith('.'):
            continue
        name = path.stem.lower()
        if not NAME.match(name):
            print(f'skip  {path.name}: name it in lowercase letters, digits and dashes (it becomes the file name)')
            continue
        image = load(path)
        if max(image.size) < LONG_EDGES[0]:
            print(f'note  {path.name} is only {max(image.size)}px on its long edge; it will look soft')
        sizes = [save(ImageOps.fit(image, THUMB, method=Image.Resampling.LANCZOS), out / f'{name}-thumb.webp', 'thumb')]
        sizes += [save(fit(image, edge), out / f'{name}-{edge}.webp', edge) for edge in LONG_EDGES]
        total += sum(sizes)
        print(f'wrote {collection}/{name}: {image.width}x{image.height} -> ' + ', '.join(f'{size // 1024} KB' for size in sizes))
        if image.height > image.width:
            widths = [fit(image, edge).width for edge in LONG_EDGES]
            print(f'      {name} is tall: give it `widths: {widths}` in photos.const.ts')
    print(f'{total // 1024} KB in all')


if __name__ == '__main__':
    main()
