import type { CSSProperties } from "react";

const INK = "#14161c";
const WHITE = "#ffffff";

function getLuminance(hex: string): number {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** Tamna ili bela slova, šta god se na boji partnera bolje čita. */
export function getInkOn(color: string): string {
  const luminance = getLuminance(color);
  const onWhite = 1.05 / (luminance + 0.05);
  const onInk = (luminance + 0.05) / (getLuminance(INK) + 0.05);
  return onWhite >= onInk ? WHITE : INK;
}

/** Traka u boji partnera; auto je u boji slova, da se uvek vidi. */
export function getBandStyle(color: string): CSSProperties {
  const ink = getInkOn(color);
  const isLight = ink === WHITE;
  return {
    background: color,
    color: ink,
    "--car": ink,
    "--car-shade": isLight ? "#cdd2de" : "#000000",
    "--car-light": isLight ? "#ffffff" : "#3a3f4d",
    "--car-shadow": "rgb(0 0 0 / 0.25)",
  } as CSSProperties;
}
