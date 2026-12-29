type Rule = [pattern: RegExp, name: string];

// Redosled je važan: Edge i Opera u nazivu imaju i „Chrome“, a svi imaju „Safari“.
const BROWSERS: Rule[] = [
  [/Edg(e|A|iOS)?\//, 'Edge'],
  [/OPR\//, 'Opera'],
  [/SamsungBrowser\//, 'Samsung Internet'],
  [/(Firefox|FxiOS)\//, 'Firefox'],
  [/(Chrome|CriOS)\//, 'Chrome'],
  [/Version\/.*Safari\//, 'Safari'],
];

// Android u nazivu ima i „Linux“, a iPhone i iPad „Mac OS X“.
const SYSTEMS: Rule[] = [
  [/iPhone/, 'iPhone'],
  [/iPad/, 'iPad'],
  [/Android/, 'Android'],
  [/Windows/, 'Windows'],
  [/Mac OS X/, 'Mac'],
  [/CrOS/, 'ChromeOS'],
  [/Linux/, 'Linux'],
];

/** `Chrome, Windows` iz `User-Agent` zaglavlja, ili `null` kada se ne prepozna. */
export function getDeviceName(userAgent: string | undefined): string | null {
  const find = (rules: Rule[]) =>
    rules.find(([pattern]) => pattern.test(userAgent ?? ''))?.[1];
  return [find(BROWSERS), find(SYSTEMS)].filter(Boolean).join(', ') || null;
}
