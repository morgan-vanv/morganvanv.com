import { altAz, j2000ToHorizontalMatrix, multiply, raDecToVector } from '../../../shared/sky/sky-math';

/** How high (degrees above the horizon, negative below) a J2000 position is at a place and moment. */
export function altitudeAt(sky: { ra: number; dec: number }, date: Date, lat: number, lon: number): number {
  return altAz(multiply(j2000ToHorizontalMatrix(date, lat, lon), raDecToVector(sky.ra, sky.dec))).alt;
}

/** Under this it's behind the trees and the haze, whatever the horizon says. */
export const LOW_DEGREES = 10;

export interface SkyLine {
  up: boolean;
  text: string;
}

/** The line under an astrophoto: is its subject over the sky's place right now? */
export function skyLine(altitude: number, mine: boolean): SkyLine {
  const where = mine ? 'your sky' : 'Cincinnati';
  if (altitude <= 0) return { up: false, text: `below the horizon right now` };
  const height = `${Math.round(altitude)}° up`;
  return { up: true, text: `${altitude < LOW_DEGREES ? 'low over' : 'over'} ${where} now · ${height}` };
}
