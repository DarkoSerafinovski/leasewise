export interface PortfolioPreset {
  name: string;
  description: string;
  /** Oznaka instrumenta i udeo u procentima (zbir je 100). */
  composition: Record<string, number>;
}

/** Gotovi predlozi; isti sastav koristi i seed (`portfolio-templates.data.ts`). */
export const PORTFOLIO_PRESETS: PortfolioPreset[] = [
  {
    name: "Veoma oprezan",
    description: "Samo gotovina i kratke obveznice, bez akcija.",
    composition: { XEON: 60, IBCN: 40 },
  },
  {
    name: "Oprezan",
    description:
      "Pretežno gotovina i kratke obveznice, uz malo akcija i zlata.",
    composition: { XEON: 30, IBCN: 25, VWCE: 20, EUNW: 15, SGLN: 10 },
  },
  {
    name: "Uravnotežen",
    description:
      "Oko pola u akcijama, ostatak u obveznicama, zlatu i gotovini.",
    composition: { VWCE: 45, EUN5: 20, SGLN: 15, IUSU: 10, XEON: 10 },
  },
  {
    name: "Dinamičan",
    description: "Pretežno akcije, uz zlato i mali udeo bitkoina.",
    composition: { EUNL: 55, SXRV: 15, SGLN: 15, IS3N: 10, BTC: 5 },
  },
  {
    name: "Svetske akcije",
    description:
      "Samo akcije: razvijena tržišta, tržišta u razvoju i male firme.",
    composition: { EUNL: 75, IS3N: 15, IUSN: 10 },
  },
  {
    name: "Dividende i nekretnine",
    description: "Firme sa visokim dividendama, nekretnine i obveznice.",
    composition: { VGWD: 60, EUN5: 25, IQQ6: 15 },
  },
  {
    name: "Zaštita od inflacije",
    description: "Zlato, robe, energija i obveznice vezane za inflaciju.",
    composition: { SGLN: 30, IBCI: 30, EXXY: 20, XDW0: 20 },
  },
];
