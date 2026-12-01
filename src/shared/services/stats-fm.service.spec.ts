import { periodQuery, thisYear } from './stats-fm.service';

describe('stats.fm periods', () => {
  it('asks for a named range by name', () => {
    expect(periodQuery('weeks')).toBe('range=weeks');
    expect(periodQuery('lifetime')).toBe('range=lifetime');
  });

  it('asks for a custom window in milliseconds, open-ended unless it has an end', () => {
    expect(periodQuery({ after: 1767225600000 })).toBe('after=1767225600000');
    expect(periodQuery({ after: 1767225600000, before: 1769904000000 })).toBe('after=1767225600000&before=1769904000000');
  });

  it('starts "this year" at the first moment of the calendar year (UTC)', () => {
    expect(thisYear(new Date('2026-11-30T22:34:00-05:00'))).toEqual({ after: Date.UTC(2026, 0, 1) });
    expect(thisYear(new Date('2027-01-01T00:00:00Z'))).toEqual({ after: Date.UTC(2027, 0, 1) });
  });
});
