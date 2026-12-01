import { inject, Injectable } from '@angular/core';
import { ApiCacheService } from './api-cache.service';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface StatsFmAlbum {
  id: number;
  name: string;
  image: string;
}

export interface StatsFmArtist {
  id: number;
  name: string;
  image: string;
  genres: string[];
  followers: number;
  spotifyPopularity: number;
}

export interface StatsFmTrack {
  id: number;
  name: string;
  durationMs: number;
  explicit: boolean;
  albums: StatsFmAlbum[];
  artists: StatsFmArtist[];
  spotifyPreview: string | null;
}

export interface StatsFmTopAlbum {
  position: number;
  streams: number;
  playedMs: number;
  album: {
    id: number;
    name: string;
    image: string;
    artists: StatsFmArtist[];
  };
}

export interface StatsFmTopArtist {
  position: number;
  streams: number;
  playedMs: number;
  artist: StatsFmArtist;
}

export interface StatsFmTopTrack {
  position: number;
  streams: number;
  playedMs: number;
  track: StatsFmTrack;
}

export interface StatsFmRecentStream {
  platform: string;
  endTime: string;
  track: StatsFmTrack;
}

export interface StatsFmCurrentStream {
  date: string;
  isPlaying: boolean;
  progressMs: number;
  track: StatsFmTrack;
}

/**
 * The API's named ranges: today, the last 7 days (`days`), 4 weeks (`weeks`), 6 months (`months`) and everything
 * (`lifetime`). Anything else is "invalid range" (400); for any other window, pass `after` (and `before`).
 */
export type StatsFmRange = 'today' | 'days' | 'weeks' | 'months' | 'lifetime';

/** A custom window in Unix milliseconds, in place of a named range: everything from `after`, up to `before` if given. */
export interface StatsFmWindow {
  after: number;
  before?: number;
}

export type StatsFmPeriod = StatsFmRange | StatsFmWindow;

/** The query string for a period: `range=weeks`, or `after=…` (`&before=…`). */
export function periodQuery(period: StatsFmPeriod): string {
  if (typeof period === 'string') return `range=${period}`;
  return period.before === undefined ? `after=${period.after}` : `after=${period.after}&before=${period.before}`;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The last 365 days as a window, which the API has no named range for. It starts on a UTC midnight, so the URL
 * (the cache's key) stays the same all day.
 */
export function lastYear(now: Date = new Date()): StatsFmWindow {
  return { after: Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - 365 * DAY_MS };
}

const BASE_URL = 'https://api.stats.fm/api/v1';

@Injectable({ providedIn: 'root' })
export class StatsFmService {
  private http = inject(ApiCacheService);

  getTopAlbums(username: string, period: StatsFmPeriod = 'months'): Observable<StatsFmTopAlbum[]> {
    return this.http
      .get<{ items: StatsFmTopAlbum[] }>(`${BASE_URL}/users/${encodeURIComponent(username)}/top/albums?${periodQuery(period)}`)
      .pipe(map(r => r.items));
  }

  getTopArtists(username: string, period: StatsFmPeriod = 'weeks'): Observable<StatsFmTopArtist[]> {
    return this.http
      .get<{ items: StatsFmTopArtist[] }>(`${BASE_URL}/users/${encodeURIComponent(username)}/top/artists?${periodQuery(period)}`)
      .pipe(map(r => r.items));
  }

  getTopTracks(username: string, period: StatsFmPeriod = 'weeks'): Observable<StatsFmTopTrack[]> {
    return this.http
      .get<{ items: StatsFmTopTrack[] }>(`${BASE_URL}/users/${encodeURIComponent(username)}/top/tracks?${periodQuery(period)}`)
      .pipe(map(r => r.items));
  }

  getRecentStreams(username: string, limit = 10, ttlMs?: number): Observable<StatsFmRecentStream[]> {
    return this.http
      .get<{ items: StatsFmRecentStream[] }>(`${BASE_URL}/users/${encodeURIComponent(username)}/streams/recent?limit=${limit}`, ttlMs)
      .pipe(map(r => r.items ?? []));
  }

  /**
   * What's playing right now, or null when nothing is (the API answers with
   * an empty body) or the user keeps it private. Never cached.
   */
  getCurrentStream(username: string): Observable<StatsFmCurrentStream | null> {
    return this.http
      .get<{ item?: StatsFmCurrentStream | null } | null>(`${BASE_URL}/users/${encodeURIComponent(username)}/streams/current`, 0)
      .pipe(map(r => r?.item ?? null));
  }
}
