import { existsSync } from 'node:fs';
import { PHOTO_COLLECTIONS, PhotoCollection } from '../../../shared/constants/photos.const';
import { tilePrints } from './photos-art';

const one = (id: string) => ({ id, versions: [{ label: '', file: id, alt: `Photo ${id}` }] as [{ label: string; file: string; alt: string }] });

describe('tilePrints', () => {
  it('takes the first photo of the first two collections that have any, then the next one along', () => {
    const collections: PhotoCollection[] = [
      { id: 'none', name: 'None', photos: [] },
      { id: 'a', name: 'A', photos: [one('a1'), one('a2')] },
      { id: 'b', name: 'B', photos: [one('b1')] },
    ];
    expect(tilePrints(collections)).toEqual(['/photos/a/a1-thumb.webp', '/photos/b/b1-thumb.webp', '/photos/a/a2-thumb.webp']);
    expect(tilePrints([collections[0]])).toEqual([]);
    expect(tilePrints([collections[2]])).toEqual(['/photos/b/b1-thumb.webp']);
  });

  it('uses real files for the real collections', () => {
    const prints = tilePrints(PHOTO_COLLECTIONS);
    expect(prints.length).toBe(3);
    for (const print of prints) expect(existsSync(`public${print}`)).toBe(true);
  });
});
