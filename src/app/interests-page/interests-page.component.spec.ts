import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { InterestsPageComponent, photoLine } from './interests-page.component';
import { PHOTO_COLLECTIONS, PHOTO_TOTAL } from '../../shared/constants/photos.const';
import { isUnderConstruction } from '../../shared/constants/under-construction.const';

const HOUR = 3_600_000;

describe('InterestsPageComponent', () => {
  let component: InterestsPageComponent;
  let fixture: ComponentFixture<InterestsPageComponent>;
  let http: HttpTestingController;

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [InterestsPageComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(InterestsPageComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('formats playtime in whole units', () => {
    expect(component.formatPlaytime(210 * HOUR + 59 * 60_000)).toBe('210 hrs');
    expect(component.formatPlaytime(1_234 * HOUR)).toBe('1,234 hrs');
    expect(component.formatPlaytime(2 * HOUR)).toBe('2 hrs');
    expect(component.formatPlaytime(HOUR + 30 * 60_000)).toBe('1 hr');
    expect(component.formatPlaytime(45 * 60_000)).toBe('45 min');
  });

  it("puts the last 6 months' most-played album on the Music tile's sleeve", async () => {
    const album = (name: string, streams: number) => ({
      position: 0, streams, playedMs: 0, album: { id: streams, name, image: `https://img.test/${name}.jpg`, artists: [{ name: 'Band' }] },
    });
    http.match(r => r.url.includes('/top/albums') && r.url.includes('range=months'))
      .forEach(req => req.flush({ items: [album('Second', 40), album('First', 103)] }));
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const sleeve = el.querySelector<HTMLImageElement>('app-music-sleeve img')!;
    expect(sleeve.src).toBe('https://img.test/First.jpg');
    expect(sleeve.alt).toBe('My top album of the last 6 months: First, Band');
    const musicTile = [...el.querySelectorAll('app-vertical-nav-item')].find(t => t.textContent?.includes('Music'))!;
    expect(musicTile.querySelector('.status')?.textContent?.trim()).toBe('#1 · 6 months');
  });

  it('keeps a blank sleeve and no status pill when stats.fm has no albums', async () => {
    http.match(r => r.url.includes('/top/albums')).forEach(req => req.flush({ items: [] }));
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-music-sleeve .sleeve')).not.toBeNull();
    expect(el.querySelector('app-music-sleeve img')).toBeNull();
    const musicTile = [...el.querySelectorAll('app-vertical-nav-item')].find(t => t.textContent?.includes('Music'))!;
    expect(musicTile.querySelector('.status')).toBeNull();
  });

  it("shows the OSRS character's combat level in the tile's status pill", async () => {
    http.match(r => r.url.includes('/players/')).forEach(req => req.flush({
      combatLevel: 124, ehp: 1, ehb: 1, latestSnapshot: { data: { skills: { overall: { level: 2240 } }, bosses: {}, activities: {} } },
    }));
    await fixture.whenStable();
    const osrsTile = [...(fixture.nativeElement as HTMLElement).querySelectorAll('app-vertical-nav-item')].find(t => t.textContent?.includes('RuneScape'))!;
    expect(osrsTile.querySelector('.status')?.textContent?.trim()).toBe('combat 124');
  });

  it('numbers the top songs and highlights the top three', async () => {
    // Open the Music section so its content renders.
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await fixture.whenStable();

    const req = http.match(r => r.url.includes('/top/tracks'))[0];
    const track = (i: number) => ({
      position: i + 1, streams: 10 - i, playedMs: 0,
      track: { id: i, name: `Song ${i}`, durationMs: 1, explicit: false, spotifyPreview: null, artists: [{ name: 'Band' }], albums: [] },
    });
    req.flush({ items: [0, 1, 2, 3].map(track) });
    await fixture.whenStable();

    const ranks = [...(fixture.nativeElement as HTMLElement).querySelectorAll('.stats-rank')];
    expect(ranks.map(r => r.textContent?.trim())).toEqual(['1', '2', '3', '4']);
    expect(ranks.map(r => r.classList.contains('top'))).toEqual([true, true, true, false]);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Band · 10 plays');
  });

  it('hides the page header while a section is open', async () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-page-header h1')?.textContent).toBe('Interests');

    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await fixture.whenStable();
    expect(el.querySelector('app-page-header')).toBeNull();
    // Still exactly one h1, for screen readers.
    expect([...el.querySelectorAll('h1')].map(h => h.textContent)).toEqual(['Interests']);
  });

  it('switches the visible top list with the toggle buttons', async () => {
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const active = () => [...el.querySelectorAll('.stats-column.is-active')].map(c => c.id);
    expect(active()).toEqual(['music-list-songs']);

    const albums = [...el.querySelectorAll<HTMLButtonElement>('.list-tab')].find(t => t.textContent?.trim() === 'Albums')!;
    albums.click();
    await fixture.whenStable();
    expect(active()).toEqual(['music-list-albums']);
    expect(albums.getAttribute('aria-pressed')).toBe('true');
  });

  it('shows Favorite Media for real once it is off the under-construction list, and the sign until then', async () => {
    const el = fixture.nativeElement as HTMLElement;
    const tile = () => [...el.querySelectorAll('app-vertical-nav-item')].find(t => t.textContent?.includes('Favorite Media'))!;
    const underConstruction = isUnderConstruction('favorite-media');
    expect(!!tile().querySelector('.tile-construction')).toBe(underConstruction);
    expect(!!tile().querySelector('app-media-preview')).toBe(!underConstruction);

    // Its content only renders once the tile is open.
    tile().querySelector<HTMLElement>('.item-card-wrapper')!.click();
    await fixture.whenStable();
    expect(!!tile().querySelector('.construction-notice')).toBe(underConstruction);
    expect(!!tile().querySelector('app-favorite-media')).toBe(!underConstruction);
  });

  it('shows My Photos on its tile: the count, what is inside and the photo on the table', async () => {
    const el = fixture.nativeElement as HTMLElement;
    const tile = () => [...el.querySelectorAll('app-vertical-nav-item')].find(t => t.textContent?.includes('My Photos'))!;
    expect(isUnderConstruction('my-photos')).toBe(false);
    expect(tile().querySelector('.status')?.textContent?.trim()).toBe(`${PHOTO_TOTAL} photos`);
    expect(tile().querySelectorAll('app-photos-art .print img').length).toBe(3);
    expect(tile().querySelector('.tile-photo .title')?.textContent).toBe('NGC 2264 · Christmas Tree and Cone');
    for (const collection of PHOTO_COLLECTIONS) expect(tile().textContent).toContain(collection.name.toLowerCase());

    // Its content only renders once the tile is open.
    expect(tile().querySelector('app-my-photos')).toBeNull();
    tile().querySelector<HTMLElement>('.item-card-wrapper')!.click();
    await fixture.whenStable();
    expect(tile().querySelector('app-my-photos .stage')).not.toBeNull();
    expect(tile().querySelector('.construction-notice')).toBeNull();
  });
});

describe('photoLine', () => {
  const version = [{ label: '', file: 'a', alt: 'A photo of something' }] as [{ label: string; file: string; alt: string }];

  it('names the first photo of the first collection that has one', () => {
    expect(photoLine([
      { id: 'none', name: 'None', photos: [] },
      { id: 'sky', name: 'The Sky', photos: [{ id: 'a', title: 'M45', subtitle: 'The Pleiades · in Taurus', versions: version }] },
    ])).toBe('M45 · The Pleiades');
  });

  it('falls back to the collection, and to nothing when there are no photos at all', () => {
    expect(photoLine([{ id: 'trip', name: 'A Trip', photos: [{ id: 'a', versions: version }] }])).toBe('A Trip');
    expect(photoLine([{ id: 'none', name: 'None', photos: [] }])).toBeNull();
  });
});
