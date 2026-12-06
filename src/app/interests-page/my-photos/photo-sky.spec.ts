import { altitudeAt, skyLine } from './photo-sky';

const CINCINNATI = { lat: 39.1, lon: -84.51 };
const M42 = { ra: 83.82, dec: -5.39 };
const POLARIS = { ra: 37.95, dec: 89.26 };

describe('altitudeAt', () => {
  it('keeps the pole star at about the latitude, whatever the hour', () => {
    for (const hour of [0, 6, 12, 18]) {
      const altitude = altitudeAt(POLARIS, new Date(Date.UTC(2026, 11, 5, hour)), CINCINNATI.lat, CINCINNATI.lon);
      expect(Math.abs(altitude - CINCINNATI.lat)).toBeLessThan(1.5);
    }
  });

  it('puts Orion high on a December night and under the ground on a December afternoon', () => {
    // 05:30 UTC is half past midnight in Cincinnati: Orion is near the meridian, about 90 - 39.1 - 5.4 up.
    const night = altitudeAt(M42, new Date(Date.UTC(2026, 11, 6, 5, 30)), CINCINNATI.lat, CINCINNATI.lon);
    expect(night).toBeGreaterThan(40);
    expect(night).toBeLessThan(46);
    expect(altitudeAt(M42, new Date(Date.UTC(2026, 11, 5, 18)), CINCINNATI.lat, CINCINNATI.lon)).toBeLessThan(0);
  });
});

describe('skyLine', () => {
  it('says where it is, over Cincinnati or the visitor\'s own sky', () => {
    expect(skyLine(44.6, false)).toEqual({ up: true, text: 'over Cincinnati now · 45° up' });
    expect(skyLine(44.6, true)).toEqual({ up: true, text: 'over your sky now · 45° up' });
    expect(skyLine(4, false)).toEqual({ up: true, text: 'low over Cincinnati now · 4° up' });
    expect(skyLine(-12, false)).toEqual({ up: false, text: 'below the horizon right now' });
  });
});
