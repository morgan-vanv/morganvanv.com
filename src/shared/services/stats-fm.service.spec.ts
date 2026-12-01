import { periodQuery } from './stats-fm.service';

describe('stats.fm periods', () => {
  it('asks for a named range by name', () => {
    expect(periodQuery('weeks')).toBe('range=weeks');
    expect(periodQuery('lifetime')).toBe('range=lifetime');
  });

  it('asks for a custom window in milliseconds, open-ended unless it has an end', () => {
    expect(periodQuery({ after: 1767225600000 })).toBe('after=1767225600000');
    expect(periodQuery({ after: 1767225600000, before: 1769904000000 })).toBe('after=1767225600000&before=1769904000000');
  });
});
