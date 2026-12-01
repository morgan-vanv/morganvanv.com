import { lastYear, periodQuery } from './stats-fm.service';

describe('stats.fm periods', () => {
  it('asks for a named range by name', () => {
    expect(periodQuery('weeks')).toBe('range=weeks');
    expect(periodQuery('lifetime')).toBe('range=lifetime');
  });

  it('asks for a custom window in milliseconds, open-ended unless it has an end', () => {
    expect(periodQuery({ after: 1767225600000 })).toBe('after=1767225600000');
    expect(periodQuery({ after: 1767225600000, before: 1769904000000 })).toBe('after=1767225600000&before=1769904000000');
  });

  it('starts "the last year" 365 days back, on a UTC midnight, so it holds all day', () => {
    const start = Date.UTC(2025, 11, 1);
    expect(lastYear(new Date('2026-12-01T00:00:00Z'))).toEqual({ after: start });
    expect(lastYear(new Date('2026-12-01T23:59:59Z'))).toEqual({ after: start });
    expect(lastYear(new Date('2026-12-02T00:00:00Z'))).toEqual({ after: start + 24 * 60 * 60 * 1000 });
  });
});
