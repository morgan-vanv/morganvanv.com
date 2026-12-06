import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PHOTO_COLLECTIONS, PHOTO_THUMB_SIZE, photoUrl } from '../../../shared/constants/photos.const';

/**
 * The My Photos tile's art: three small prints off the table, the first photo of each of the first
 * two collections that have any, then the next one along. Decorative: the section itself describes them.
 */
@Component({
  selector: 'app-photos-art',
  template: `
    @for (print of prints; track print) {
      <span class="print"><img [src]="print" alt="" [width]="size.width" [height]="size.height" decoding="async" /></span>
    }
  `,
  styleUrl: './photos-art.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PhotosArtComponent {
  readonly size = PHOTO_THUMB_SIZE;
  readonly prints = tilePrints();
}

export function tilePrints(collections = PHOTO_COLLECTIONS): string[] {
  const filled = collections.filter(collection => collection.photos.length);
  const pick = (c: number, p: number) => {
    const photo = filled[c]?.photos[p];
    return photo ? photoUrl(filled[c].id, photo.versions[0].file, 'thumb') : null;
  };
  return [pick(0, 0), pick(1, 0), pick(0, 1)].filter((url): url is string => !!url);
}
