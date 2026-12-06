import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { PHOTO_COLLECTIONS, PHOTO_THUMB_SIZE, PHOTO_TOTAL, PhotoSize, photoCount, photoSrcset, photoUrl } from './photos.const';

const KB = 1024;
/** The most each size may weigh. scripts/build-photos.py aims a little under these. */
const CEILING: Record<PhotoSize, number> = { thumb: 32 * KB, '960': 200 * KB, '1600': 512 * KB };
const SIZES: readonly PhotoSize[] = ['thumb', '960', '1600'];

/** A webp's RIFF chunks: each one's four-letter name and where its data starts. */
function chunks(data: Uint8Array): { name: string; at: number }[] {
  const found: { name: string; at: number }[] = [];
  const u32 = (at: number) => (data[at] | data[at + 1] << 8 | data[at + 2] << 16 | data[at + 3] << 24) >>> 0;
  for (let at = 12; at + 8 <= data.length; at += 8 + u32(at + 4) + (u32(at + 4) & 1)) {
    found.push({ name: String.fromCharCode(...data.slice(at, at + 4)), at: at + 8 });
  }
  return found;
}

/** A webp's [width, height], from its VP8/VP8L/VP8X header. */
function webpSize(data: Uint8Array): [number, number] | null {
  const tag = String.fromCharCode(...data.slice(12, 16));
  const u24 = (at: number) => data[at] | data[at + 1] << 8 | data[at + 2] << 16;
  if (tag === 'VP8X') return [u24(24) + 1, u24(27) + 1];
  if (tag === 'VP8L') {
    const bits = data[21] | data[22] << 8 | data[23] << 16 | data[24] << 24;
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  if (tag === 'VP8 ') return [(data[26] | data[27] << 8) & 0x3fff, (data[28] | data[29] << 8) & 0x3fff];
  return null;
}

const versions = PHOTO_COLLECTIONS.flatMap(collection =>
  collection.photos.flatMap(photo => photo.versions.map(version => ({ collection: collection.id, photo, version }))));

describe('PHOTO_COLLECTIONS', () => {
  it('gives every collection and photo its own id, and every file one owner', () => {
    const collectionIds = PHOTO_COLLECTIONS.map(collection => collection.id);
    expect(new Set(collectionIds).size).toBe(collectionIds.length);
    for (const collection of PHOTO_COLLECTIONS) {
      const ids = collection.photos.map(photo => photo.id);
      expect(new Set(ids).size, collection.id).toBe(ids.length);
    }
    const files = versions.map(({ collection, version }) => `${collection}/${version.file}`);
    expect(new Set(files).size).toBe(files.length);
    expect(PHOTO_TOTAL).toBe(PHOTO_COLLECTIONS.reduce((sum, collection) => sum + collection.photos.length, 0));
  });

  it('describes every photo, and names the versions of any photo that has more than one', () => {
    for (const { photo, version } of versions) {
      expect(version.alt.trim().length, `${photo.id} needs alt text`).toBeGreaterThan(10);
      if (photo.versions.length > 1) expect(version.label, `${photo.id}: a version needs a label for the switch`).toBeTruthy();
    }
    for (const { photo } of versions) {
      const labels = photo.versions.map(version => version.label);
      expect(new Set(labels).size, photo.id).toBe(labels.length);
    }
  });

  it('keeps sky positions in range', () => {
    for (const { photo } of versions) {
      if (!photo.sky) continue;
      expect(photo.sky.ra).toBeGreaterThanOrEqual(0);
      expect(photo.sky.ra).toBeLessThan(360);
      expect(Math.abs(photo.sky.dec)).toBeLessThanOrEqual(90);
    }
  });

  it('has every file in public/photos at its size, light, and with nothing orphaned', () => {
    const named = new Set<string>();
    for (const { collection, version } of versions) {
      const dimensions = SIZES.map(size => {
        const url = photoUrl(collection, version.file, size);
        named.add(url);
        const file = `public${url}`;
        expect(existsSync(file), `${file} is missing (scripts/build-photos.py)`).toBe(true);
        expect(statSync(file).size, `${file} is too heavy`).toBeLessThanOrEqual(CEILING[size]);
        return webpSize(readFileSync(file))!;
      });
      const [thumb, medium, large] = dimensions;
      expect(thumb, version.file).toEqual([PHOTO_THUMB_SIZE.width, PHOTO_THUMB_SIZE.height]);
      expect(Math.max(...medium), version.file).toBe(960);
      expect(Math.max(...large), version.file).toBeLessThanOrEqual(1600);
      expect(Math.max(...large), version.file).toBeGreaterThanOrEqual(960);
      // srcset tells the browser each file's real width; a tall photo's isn't its long edge.
      expect(version.widths ?? [960, 1600], `${version.file}: set widths to [${medium[0]}, ${large[0]}]`).toEqual([medium[0], large[0]]);
      // The two whole sizes are the same picture: same shape, to within a pixel of rounding.
      expect(Math.abs(medium[0] / medium[1] - large[0] / large[1]), version.file).toBeLessThan(0.01);
    }
    const onDisk = existsSync('public/photos')
      ? readdirSync('public/photos').flatMap(folder => readdirSync(`public/photos/${folder}`).map(file => `/photos/${folder}/${file}`))
      : [];
    expect(onDisk.filter(file => !named.has(file)), 'files no photo uses').toEqual([]);
  });

  it('serves no metadata: no EXIF (GPS, serials, timestamps), XMP or embedded profile in any file', () => {
    for (const { collection, version } of versions) {
      for (const size of SIZES) {
        const file = `public${photoUrl(collection, version.file, size)}`;
        const data = readFileSync(file);
        expect(String.fromCharCode(...data.slice(0, 4)) + String.fromCharCode(...data.slice(8, 12)), file).toBe('RIFFWEBP');
        const names = chunks(data).map(chunk => chunk.name);
        expect(names.filter(name => ['EXIF', 'XMP ', 'ICCP'].includes(name)), file).toEqual([]);
      }
    }
  });
});

describe('photoSrcset', () => {
  it('names each whole size with its real width', () => {
    expect(photoSrcset('trip', { label: '', file: 'a', alt: 'A lake' })).toBe('/photos/trip/a-960.webp 960w, /photos/trip/a-1600.webp 1600w');
    expect(photoSrcset('trip', { label: '', file: 'b', alt: 'A creek', widths: [640, 1067] }))
      .toBe('/photos/trip/b-960.webp 640w, /photos/trip/b-1600.webp 1067w');
  });
});

describe('photoCount', () => {
  it('counts in words', () => {
    expect(photoCount(0)).toBe('0 photos');
    expect(photoCount(1)).toBe('1 photo');
    expect(photoCount(28)).toBe('28 photos');
  });
});
