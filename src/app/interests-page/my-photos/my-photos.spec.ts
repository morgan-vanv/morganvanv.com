import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MyPhotosComponent } from './my-photos';
import { PHOTO_COLLECTIONS, PhotoCollection } from '../../../shared/constants/photos.const';
import { SkyService } from '../../../shared/sky/sky.service';

// Placeholders in the shape Morgan's collections take; the real ones live in the constant.
const COLLECTIONS: PhotoCollection[] = [
  {
    id: 'sky', name: 'The Sky',
    photos: [
      {
        id: 'two', title: 'B 33', subtitle: 'Horsehead · in Orion', sky: { ra: 37.95, dec: 89.26 },
        versions: [{ label: 'RGB', file: 'two-rgb', alt: 'Two, in colour' }, { label: 'HOO', file: 'two-hoo', alt: 'Two, in HOO' }],
        facts: [{ label: 'Scope', value: 'T74' }],
      },
      { id: 'one', title: 'M45', versions: [{ label: '', file: 'one', alt: 'One of them' }] },
    ],
  },
  {
    id: 'trip', name: 'A Trip', facts: [{ label: 'Shot', value: 'August 2020' }],
    photos: [
      { id: 'a', versions: [{ label: '', file: 'a', alt: 'A lake' }], facts: [{ label: 'Camera', value: 'iPhone 11' }] },
      { id: 'b', caption: 'a caption of mine', versions: [{ label: '', file: 'b', alt: 'A creek' }] },
      { id: 'c', versions: [{ label: '', file: 'c', alt: 'A peak', widths: [640, 1067] }] },
    ],
  },
  { id: 'empty', name: 'Assorted', photos: [] },
];

describe('MyPhotosComponent', () => {
  let fixture: ComponentFixture<MyPhotosComponent>;
  let el: HTMLElement;

  async function render(collections: readonly PhotoCollection[] = COLLECTIONS) {
    fixture = TestBed.createComponent(MyPhotosComponent);
    fixture.componentRef.setInput('collections', collections);
    await fixture.whenStable();
    el = fixture.nativeElement as HTMLElement;
  }

  const buttons = (selector: string) => [...el.querySelectorAll<HTMLButtonElement>(selector)];
  const press = async (button: HTMLButtonElement) => {
    button.click();
    await fixture.whenStable();
  };
  const collectionButton = (name: string) => buttons('.collection').find(button => button.textContent?.includes(name))!;
  const photo = () => el.querySelector<HTMLImageElement>('.stage .photo');
  const facts = () => [...el.querySelectorAll('.facts div')].map(row => row.textContent?.trim());

  it('opens on the first photo of the first collection, with its slate', async () => {
    await render();
    expect(collectionButton('The Sky').getAttribute('aria-pressed')).toBe('true');
    expect(photo()?.getAttribute('src')).toBe('/photos/sky/two-rgb-960.webp');
    expect(photo()?.getAttribute('srcset')).toBe('/photos/sky/two-rgb-960.webp 960w, /photos/sky/two-rgb-1600.webp 1600w');
    expect(photo()?.alt).toBe('Two, in colour');
    expect(photo()?.getAttribute('loading')).toBe('lazy');
    expect(el.querySelector('.title')?.textContent).toBe('B 33');
    expect(el.querySelector('.subtitle')?.textContent).toBe('Horsehead · in Orion');
    expect(el.querySelector('.position')?.textContent).toBe('1 / 2');
    expect(facts()).toEqual(['ScopeT74']);
  });

  it('counts every collection on its button, the empty one too', async () => {
    await render();
    expect(buttons('.collection').map(button => button.querySelector('.count')?.textContent?.replace(/\s+/g, ' ').trim()))
      .toEqual([', 2 photos', ', 3 photos', ', 0 photos']);
  });

  it('offers a versions switch only on a photo that has more than one', async () => {
    await render();
    expect(buttons('.version').map(button => button.textContent?.trim())).toEqual(['RGB', 'HOO']);
    await press(buttons('.version')[1]);
    expect(photo()?.getAttribute('src')).toBe('/photos/sky/two-hoo-960.webp');
    expect(photo()?.alt).toBe('Two, in HOO');
    expect(buttons('.version')[1].getAttribute('aria-pressed')).toBe('true');

    // On to a photo with one version: no switch, and the next photo starts on its first version.
    await press(buttons('.step')[1]);
    expect(el.querySelector('.versions')).toBeNull();
    expect(photo()?.getAttribute('src')).toBe('/photos/sky/one-960.webp');
    await press(buttons('.step')[0]);
    expect(photo()?.getAttribute('src')).toBe('/photos/sky/two-rgb-960.webp');
  });

  it('leaves out whatever a photo does not have: title, caption, facts, the sky line', async () => {
    await render();
    await press(collectionButton('A Trip'));
    expect(collectionButton('A Trip').getAttribute('aria-pressed')).toBe('true');
    expect(photo()?.getAttribute('src')).toBe('/photos/trip/a-960.webp');
    expect(el.querySelector('.title')).toBeNull();
    expect(el.querySelector('.subtitle')).toBeNull();
    expect(el.querySelector('.caption')).toBeNull();
    expect(el.querySelector('.sky-line')).toBeNull();
    expect(el.querySelector('.versions')).toBeNull();
    // The collection's facts come first, then the photo's own.
    expect(facts()).toEqual(['ShotAugust 2020', 'CameraiPhone 11']);
    expect(el.querySelector('.on-table')?.textContent).toContain('On the table · A Trip');

    await press(buttons('.thumb')[1]);
    expect(el.querySelector('.caption')?.textContent).toBe('a caption of mine');
    expect(facts()).toEqual(['ShotAugust 2020']);
  });

  it('goes round the collection with ‹ › and marks the thumbnail it is on', async () => {
    await render();
    await press(collectionButton('A Trip'));
    const pressed = () => buttons('.thumb').map(button => button.getAttribute('aria-pressed'));
    expect(pressed()).toEqual(['true', 'false', 'false']);
    await press(buttons('.step')[0]);
    expect(el.querySelector('.position')?.textContent).toBe('3 / 3');
    // A tall photo's files are narrower than their long edge, and srcset says so.
    expect(photo()?.getAttribute('srcset')).toBe('/photos/trip/c-960.webp 640w, /photos/trip/c-1600.webp 1067w');
    expect(pressed()).toEqual(['false', 'false', 'true']);
    await press(buttons('.step')[1]);
    expect(el.querySelector('.position')?.textContent).toBe('1 / 3');
    expect(el.querySelector('.rail-head')?.textContent).toContain('3 photos');
  });

  it('shows lazy, sized thumbnails with real alt text', async () => {
    await render();
    const thumb = el.querySelector<HTMLImageElement>('.thumb img')!;
    expect(thumb.getAttribute('src')).toBe('/photos/sky/two-rgb-thumb.webp');
    expect([thumb.getAttribute('width'), thumb.getAttribute('height'), thumb.getAttribute('loading')]).toEqual(['360', '240', 'lazy']);
    expect(thumb.alt).toBe('Two, in colour');
  });

  it('shows the sign for an empty collection, and starts a collection over when picked again', async () => {
    await render();
    await press(buttons('.step')[1]);
    await press(collectionButton('Assorted'));
    expect(el.querySelector('.stage--empty')?.textContent).toContain("Nothing's developed yet.");
    expect(el.querySelector('.stage--empty img')?.getAttribute('alt')).toBe('Under construction');
    expect(buttons('.step')).toEqual([]);
    expect(el.querySelector('.rail')).toBeNull();
    expect(el.querySelector('.facts')).toBeNull();

    await press(collectionButton('The Sky'));
    expect(el.querySelector('.position')?.textContent).toBe('1 / 2');
  });

  it('says whether an astrophoto\'s subject is up, over the sky\'s own place, and can look up', async () => {
    await render();
    // The pole star never sets over Cincinnati, so the line is the same at any hour.
    expect(el.querySelector('.where')?.textContent?.trim()).toMatch(/^over Cincinnati now · (38|39|40)° up$/);
    expect(el.querySelector('.where')?.classList.contains('is-up')).toBe(true);

    const sky = TestBed.inject(SkyService);
    await press(el.querySelector<HTMLButtonElement>('.look-up')!);
    expect(sky.lookingUp()).toBe(true);
  });

  it('opens the photo full size and closes on Escape without the key going further', async () => {
    await render();
    const stage = el.querySelector<HTMLButtonElement>('button.stage')!;
    stage.focus();
    await press(stage);
    const dialog = el.querySelector<HTMLElement>('.fullscreen')!;
    expect(dialog.getAttribute('role')).toBe('dialog');
    expect(dialog.querySelector('img')?.getAttribute('src')).toBe('/photos/sky/two-rgb-1600.webp');
    expect(dialog.querySelector('img')?.getAttribute('alt')).toBe('Two, in colour');

    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    dialog.dispatchEvent(escape);
    await fixture.whenStable();
    expect(escape.defaultPrevented).toBe(true);
    expect(el.querySelector('.fullscreen')).toBeNull();
    expect(document.activeElement).toBe(stage);
  });

  it('closes full size from its button or the backdrop, not from the photo itself', async () => {
    await render();
    await press(el.querySelector<HTMLButtonElement>('button.stage')!);
    el.querySelector<HTMLElement>('.fullscreen .full')!.click();
    await fixture.whenStable();
    expect(el.querySelector('.fullscreen')).not.toBeNull();
    el.querySelector<HTMLElement>('.fullscreen')!.click();
    await fixture.whenStable();
    expect(el.querySelector('.fullscreen')).toBeNull();

    await press(el.querySelector<HTMLButtonElement>('button.stage')!);
    await press(el.querySelector<HTMLButtonElement>('.fullscreen .close')!);
    expect(el.querySelector('.fullscreen')).toBeNull();
  });

  it('renders Morgan\'s real collections', async () => {
    await render(PHOTO_COLLECTIONS);
    expect(buttons('.collection').length).toBe(PHOTO_COLLECTIONS.length);
    expect(photo()?.getAttribute('src')).toContain(`/photos/${PHOTO_COLLECTIONS[0].id}/`);
  });
});
