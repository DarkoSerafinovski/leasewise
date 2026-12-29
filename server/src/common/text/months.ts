/** Broj meseci u pravilnom obliku: `71 mesec`, `84 meseca`, `60 meseci`. */
export function formatMonths(value: number): string {
  const lastTwo = value % 100;
  const last = value % 10;
  if (last === 1 && lastTwo !== 11) return `${value} mesec`;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) {
    return `${value} meseca`;
  }
  return `${value} meseci`;
}

/** U akuzativu: „radite 1 godinu, 2 godine, 5 godina“. */
export function formatYears(value: number): string {
  const lastTwo = value % 100;
  const last = value % 10;
  if (last === 1 && lastTwo !== 11) return `${value} godinu`;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) {
    return `${value} godine`;
  }
  return `${value} godina`;
}
