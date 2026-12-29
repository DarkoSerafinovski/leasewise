import { formatMonths, formatYears } from './months';

describe('formatMonths', () => {
  it.each([
    [1, '1 mesec'],
    [11, '11 meseci'],
    [12, '12 meseci'],
    [24, '24 meseca'],
    [60, '60 meseci'],
    [71, '71 mesec'],
    [84, '84 meseca'],
    [112, '112 meseci'],
    [360, '360 meseci'],
  ])('%i → %s', (value, expected) => {
    expect(formatMonths(value)).toBe(expected);
  });
});

describe('formatYears', () => {
  it.each([
    [2, '2 godine'],
    [7, '7 godina'],
    [12, '12 godina'],
    [21, '21 godinu'],
  ])('%i -> %s', (value, expected) => {
    expect(formatYears(value)).toBe(expected);
  });
});
