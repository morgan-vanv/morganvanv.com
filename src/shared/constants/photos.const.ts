/**
 * My Photos (Interests): Morgan's own photos, in collections, in page order. A photo is one or more
 * versions of the same frame (the astrophotos come in two palettes; most photos have one), and
 * everything else about it is optional: a title, a subtitle, a caption in Morgan's words, a few facts,
 * and where it is in the sky (which lights the "up right now" line). A collection may be empty.
 *
 * Adding a photo: `python3 scripts/build-photos.py <collection id> <folder of originals>` writes
 * `public/photos/<collection>/<file>-{thumb,960,1600}.webp` with the metadata stripped; then list it
 * here with real alt text. photos.const.spec.ts checks every file exists, is the right size, carries
 * no metadata and isn't too heavy, and that nothing in public/photos is orphaned.
 *
 * Captions are Morgan's: leave `caption` out until he writes one. Never name a place he hasn't.
 */
export interface PhotoVersion {
  /** What the switch calls it ("RGB", "HOO"); unused while a photo has one version. */
  label: string;
  /** The file's name in the collection's folder, without the size suffix. */
  file: string;
  alt: string;
  /**
   * How wide the `-960` and `-1600` files are, in pixels, for `srcset`. Leave it out for a landscape
   * photo, whose long edge is its width (960 and 1600); a tall one needs it (the script prints it).
   */
  widths?: readonly [number, number];
}

export interface PhotoFact {
  label: string;
  value: string;
}

export interface Photo {
  id: string;
  title?: string;
  subtitle?: string;
  caption?: string;
  versions: readonly [PhotoVersion, ...PhotoVersion[]];
  facts?: readonly PhotoFact[];
  /** J2000 right ascension and declination in degrees, for things in the sky. */
  sky?: { ra: number; dec: number };
}

export interface PhotoCollection {
  id: string;
  name: string;
  /** Facts every photo in the collection shares, shown before its own. */
  facts?: readonly PhotoFact[];
  photos: readonly Photo[];
}

export type PhotoSize = 'thumb' | '960' | '1600';

/** The thumbnail's box: every thumbnail is centre-cropped to it. */
export const PHOTO_THUMB_SIZE = { width: 360, height: 240 } as const;

export function photoUrl(collection: string, file: string, size: PhotoSize): string {
  return `/photos/${collection}/${file}-${size}.webp`;
}

/** The two whole sizes, each with its real width, for the browser to choose between. */
export function photoSrcset(collection: string, version: PhotoVersion): string {
  const [medium, large] = version.widths ?? [960, 1600];
  return `${photoUrl(collection, version.file, '960')} ${medium}w, ${photoUrl(collection, version.file, '1600')} ${large}w`;
}

/** "1 photo", "28 photos". */
export function photoCount(count: number): string {
  return `${count} ${count === 1 ? 'photo' : 'photos'}`;
}

const shot = (date: string, scope: string): PhotoFact[] => [
  { label: 'Shot', value: date },
  { label: 'Scope', value: `${scope} · StellarDock` },
];

const one = (file: string, alt: string, widths?: readonly [number, number]): [PhotoVersion] =>
  [widths ? { label: '', file, alt, widths } : { label: '', file, alt }];

const palettes = (file: string, alt: string): [PhotoVersion, PhotoVersion] => [
  { label: 'RGB', file: `${file}-rgb`, alt: `${alt}, RGB palette` },
  { label: 'HOO', file: `${file}-hoo`, alt: `${alt}, HOO palette` },
];

const IPHONE: PhotoFact[] = [{ label: 'Camera', value: 'iPhone 11' }];
const SONY: PhotoFact[] = [{ label: 'Camera', value: 'Sony α6300' }];

const glacier = (n: number, camera: PhotoFact[], alt: string, widths?: readonly [number, number]): Photo => {
  const file = `glacier-${String(n).padStart(2, '0')}`;
  return { id: file, versions: one(file, `${alt}, Glacier National Park`, widths), facts: camera };
};

export const PHOTO_COLLECTIONS: readonly PhotoCollection[] = [
  {
    id: 'sky',
    name: 'The Sky',
    // Newest first.
    photos: [
      { id: 'christmas-tree', title: 'NGC 2264', subtitle: 'Christmas Tree and Cone · in Monoceros', versions: palettes('christmas-tree', 'NGC 2264, the Christmas Tree Cluster and Cone Nebula in Monoceros'), facts: shot('2026-12-26', 'T20'), sky: { ra: 100.24, dec: 9.9 } },
      { id: 'carina', title: 'NGC 3372', subtitle: 'Carina Nebula · in Carina', versions: palettes('carina', 'NGC 3372, the Carina Nebula in Carina'), facts: shot('2026-12-04', 'T74'), sky: { ra: 161.29, dec: -59.87 } },
      { id: 'horsehead', title: 'B 33', subtitle: 'Horsehead and Flame · in Orion', versions: palettes('horsehead', 'B 33, the Horsehead and Flame nebulae in Orion'), facts: shot('2026-11-27', 'T74'), sky: { ra: 85.25, dec: -2.46 } },
      { id: 'rosette', title: 'Sh2-275', subtitle: 'Rosette Nebula · in Monoceros', versions: palettes('rosette', 'Sh2-275, the Rosette Nebula in Monoceros'), facts: shot('2026-11-27', 'T74'), sky: { ra: 97.98, dec: 4.95 } },
      { id: 'heart', title: 'IC 1805', subtitle: 'Heart Nebula · in Cassiopeia', versions: palettes('heart', 'IC 1805, the Heart Nebula in Cassiopeia'), facts: shot('2026-11-24', 'T20'), sky: { ra: 38.2, dec: 61.45 } },
      { id: 'ngc253', title: 'NGC 253', subtitle: 'Sculptor Galaxy · in Sculptor', versions: one('ngc253', 'NGC 253, the Sculptor Galaxy'), facts: shot('2026-11-08', 'T74'), sky: { ra: 11.89, dec: -25.29 } },
      { id: 'm42', title: 'M42', subtitle: 'Orion Nebula · in Orion', versions: one('m42', 'M42, the Orion Nebula'), facts: shot('2026-11-07', 'T20'), sky: { ra: 83.82, dec: -5.39 } },
      { id: 'm45', title: 'M45', subtitle: 'The Pleiades · in Taurus', versions: one('m45', 'M45, the Pleiades in Taurus'), facts: shot('2026-11-07', 'T20'), sky: { ra: 56.75, dec: 24.12 } },
    ],
  },
  {
    id: 'glacier',
    name: 'Glacier National Park',
    facts: [{ label: 'Shot', value: 'August 2020' }],
    photos: [
      glacier(1, IPHONE, 'A lake reflecting clouds and mountains'),
      glacier(2, IPHONE, 'A green valley below a flat-topped peak'),
      glacier(3, IPHONE, 'A narrow mossy gorge with a turquoise creek', [720, 1200]),
      glacier(4, IPHONE, 'A creek rushing over boulders in the forest', [720, 1200]),
      glacier(5, IPHONE, 'A clear lake below cliffs streaked with waterfalls'),
      glacier(6, SONY, 'A man in sunglasses gesturing in a meadow'),
      glacier(7, SONY, 'A meadow, a forest and a peak under clouds'),
      glacier(8, SONY, 'A man in sunglasses in profile, by the trees'),
      glacier(9, SONY, 'Stars over pine silhouettes at dusk'),
      glacier(10, SONY, 'A meadow and trees under a night sky, a glow on the horizon'),
      glacier(11, SONY, 'A dark, starry sky'),
      glacier(12, SONY, 'A starry sky with a faint Milky Way'),
      glacier(13, SONY, 'The full Moon, small in a black sky'),
      glacier(14, SONY, 'The full Moon, close up'),
      glacier(15, SONY, 'A forested valley between ridges'),
      glacier(16, SONY, "The photographer in a car's wing mirror, mountains behind"),
      glacier(17, SONY, 'A snow-patched peak beyond a road cut'),
      glacier(18, SONY, 'Cliffs above a green valley'),
      glacier(19, SONY, 'Cliffs above a valley, wildflowers in front'),
      glacier(20, SONY, 'A snow-streaked summit above green slopes'),
      glacier(21, SONY, 'Cliffs framed by trees'),
      glacier(22, SONY, 'Two sharp peaks above a valley'),
      glacier(23, SONY, 'A valley from a car window, the photographer in the wing mirror'),
      glacier(24, SONY, 'A dark blue lake below mountains, from a rock ledge'),
      glacier(25, SONY, 'A lake with a small island, framed by pines'),
      glacier(26, SONY, 'A mossy gorge with a waterfall'),
      glacier(27, SONY, 'A creek through tall pines', [640, 1067]),
      glacier(28, SONY, 'A lake below a cirque with waterfalls'),
    ],
  },
  { id: 'assorted', name: 'Assorted', photos: [] },
];

/** Every photo across the collections. */
export const PHOTO_TOTAL = PHOTO_COLLECTIONS.reduce((sum, collection) => sum + collection.photos.length, 0);
