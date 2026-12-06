import { ChangeDetectionStrategy, Component, DestroyRef, Injector, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { A11yModule } from '@angular/cdk/a11y';
import { PHOTO_COLLECTIONS, PHOTO_THUMB_SIZE, Photo, PhotoCollection, PhotoFact, PhotoVersion, photoCount, photoSrcset, photoUrl } from '../../../shared/constants/photos.const';
import { SkyService } from '../../../shared/sky/sky.service';
import { parseSkyAt } from '../../../shared/sky/sky.component';
import { altitudeAt, skyLine } from './photo-sky';

/** How often the "up right now" line is worked out again. */
export const SKY_LINE_EVERY_MS = 60_000;

/**
 * The My Photos section: a light table. One photo at a time, whole (any shape sits on the table
 * uncropped), with its slate beside it and the collection's thumbnails as the rail. Collections are
 * toggle buttons; a photo with more than one version (the astrophotos' palettes) gets a switch, and
 * every other part of a photo is optional. An empty collection shows the under-construction sign.
 * No arrow keys: ← → change page. Pressing the photo opens it full size.
 */
@Component({
  selector: 'app-my-photos',
  imports: [A11yModule],
  templateUrl: './my-photos.html',
  styleUrl: './my-photos.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyPhotosComponent {
  /** The collections; the constant, except in tests. */
  readonly collections = input<readonly PhotoCollection[]>(PHOTO_COLLECTIONS);
  readonly thumb = PHOTO_THUMB_SIZE;

  private readonly sky = inject(SkyService);
  private readonly injector = inject(Injector);

  private readonly picked = signal<string | null>(null);
  readonly index = signal(0);
  readonly versionIndex = signal(0);
  readonly fullscreen = signal(false);
  /** The sky's clock, once in the browser: null on the server, so the prerendered page says nothing. */
  private readonly now = signal<Date | null>(null);
  private opener: HTMLElement | null = null;

  /** The collection shown: the one picked, else the first. */
  readonly collection = computed<PhotoCollection>(() => {
    const all = this.collections();
    return all.find(collection => collection.id === this.picked()) ?? all[0];
  });
  readonly photo = computed<Photo | null>(() => this.collection().photos[this.index()] ?? null);
  readonly version = computed(() => {
    const photo = this.photo();
    return photo ? photo.versions[this.versionIndex()] ?? photo.versions[0] : null;
  });
  readonly facts = computed<readonly PhotoFact[]>(() => {
    const photo = this.photo();
    return photo ? [...this.collection().facts ?? [], ...photo.facts ?? []] : [];
  });
  readonly countLabel = computed(() => photoCount(this.collection().photos.length));
  readonly position = computed(() => `${this.index() + 1} / ${this.collection().photos.length}`);

  /** Is this photo's subject over the sky's place right now? Null when it isn't a thing in the sky, or not yet known. */
  readonly skyLine = computed(() => {
    const where = this.photo()?.sky;
    const now = this.now();
    if (!where || !now) return null;
    const { lat, lon, mine } = this.sky.location();
    return skyLine(altitudeAt(where, now, lat, lon), mine);
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const pinned = parseSkyAt(location.search);
      const tick = () => this.now.set(pinned ?? new Date());
      tick();
      const timer = window.setInterval(tick, SKY_LINE_EVERY_MS);
      destroyRef.onDestroy(() => window.clearInterval(timer));
    });
  }

  url(file: string, size: 'thumb' | '960' | '1600'): string {
    return photoUrl(this.collection().id, file, size);
  }

  srcset(version: PhotoVersion): string {
    return photoSrcset(this.collection().id, version);
  }

  showCollection(id: string): void {
    this.picked.set(id);
    this.show(0);
  }

  show(index: number): void {
    this.index.set(index);
    this.versionIndex.set(0);
  }

  /** ‹ › go round the collection. */
  step(by: 1 | -1): void {
    const count = this.collection().photos.length;
    if (count) this.show((this.index() + by + count) % count);
  }

  /** Hides the page, as the porch's "look up" does; focus goes to the ☾ (this button is about to be inert). */
  lookUp(): void {
    this.sky.enterLookUp();
    afterNextRender(() => {
      (document.querySelector<HTMLElement>('.sky-button') ?? document.querySelector<HTMLElement>('app-sky-look-up .back'))?.focus();
    }, { injector: this.injector });
  }

  openFullscreen(): void {
    this.opener = document.activeElement as HTMLElement | null;
    this.fullscreen.set(true);
  }

  closeFullscreen(): void {
    this.fullscreen.set(false);
    this.opener?.focus();
    this.opener = null;
  }

  onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.closeFullscreen();
  }

  /** Escape closes the photo, not the section under it (or the site-wide way back to the greeting). */
  onEscape(event: Event): void {
    this.closeFullscreen();
    event.preventDefault();
    event.stopPropagation();
  }
}
