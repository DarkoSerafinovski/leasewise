/**
 * Portfoliji za demo podatke: naziv i sastav (ticker → udeo u %).
 * Isti predlozi se nude i na frontendu (`portfolio-presets.ts`).
 */
export const PORTFOLIO_TEMPLATES: Record<string, Record<string, number>> = {
  'Veoma oprezan': { XEON: 60, IBCN: 40 },
  Oprezan: { XEON: 30, IBCN: 25, VWCE: 20, EUNW: 15, SGLN: 10 },
  Uravnotežen: { VWCE: 45, EUN5: 20, SGLN: 15, IUSU: 10, XEON: 10 },
  Dinamičan: { EUNL: 55, SXRV: 15, SGLN: 15, IS3N: 10, BTC: 5 },
  'Svetske akcije': { EUNL: 75, IS3N: 15, IUSN: 10 },
  'Dividende i nekretnine': { VGWD: 60, EUN5: 25, IQQ6: 15 },
  'Zaštita od inflacije': { SGLN: 30, IBCI: 30, EXXY: 20, XDW0: 20 },
};
