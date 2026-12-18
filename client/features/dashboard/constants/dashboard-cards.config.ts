import {
  Building2,
  TrendingUp,
  Wallet,
  Percent,
  Layers,
  AlertTriangle,
  Briefcase,
} from "lucide-react";
import { UserProfileResponse } from "../../profile/types/profile";

export const getDashboardCardsConfig = (
  isBusiness: boolean,
  profile: UserProfileResponse,
) => {
  // 1. LOGIKA ZA PRAVNA LICA
  if (isBusiness && profile.businessProfile) {
    const b = profile.businessProfile;
    const monthlyRevenue = b.annual_revenue / 12;
    const ebitdaMargin =
      b.annual_revenue > 0 ? (b.ebitda / b.annual_revenue) * 100 : 0;
    const debtToEbitda =
      b.ebitda > 0 ? (b.external_monthly_debt * 12) / b.ebitda : 0;

    return [
      {
        label: "Prosečan Mesečni Obrt",
        value: `${monthlyRevenue.toLocaleString("de-DE", { maximumFractionDigits: 0 })} €`,
        subtext: "Prosek na osnovu godišnjeg prihoda",
        icon: Building2,
      },
      {
        label: "EBITDA Margina",
        value: `${ebitdaMargin.toFixed(1)}%`,
        subtext: "Efikasnost poslovanja",
        icon: TrendingUp,
      },
      {
        label: "Zaduženost (Debt/EBITDA)",
        value: debtToEbitda.toFixed(1),
        subtext:
          debtToEbitda > 3 ? "Visoka zaduženost" : "Zdrav nivo zaduženja",
        icon: Layers,
        isNegative: debtToEbitda > 3,
      },
      {
        label: "Sistem PDV-a",
        value: b.is_tax_payer ? "Obveznik" : "Van sistema",
        subtext: b.is_tax_payer
          ? "Pravo na odbitak lizinga"
          : "Nema odbitka poreza",
        icon: Percent,
        isHighlight: true,
      },
    ];
  }

  if (profile.individualProfile) {
    const i = profile.individualProfile;
    const freeCashFlow = i.monthly_net_income - i.external_monthly_debt;
    const maxLeaseCapacity = freeCashFlow * 0.4;
    const dsti =
      i.monthly_net_income > 0
        ? (i.external_monthly_debt / i.monthly_net_income) * 100
        : 0;

    return [
      {
        label: "Raspoloživi Budžet",
        value: `${freeCashFlow.toLocaleString("de-DE")} €`,
        subtext: "Nakon odbitka svih dugovanja",
        icon: Wallet,
      },
      {
        label: "Max Rata Lizinga (40%)",
        value: `${maxLeaseCapacity.toLocaleString("de-DE")} €`,
        subtext: "Preporučeni limit rate",
        icon: TrendingUp,
      },
      {
        label: "Opterećenost plate",
        value: `${dsti.toFixed(0)}%`,
        subtext: dsti > 40 ? "Visok rizik zaduženosti" : "Zdrav nivo zaduženja",
        icon: AlertTriangle,
        isNegative: dsti > 40,
      },
      {
        label: "Status Zaposlenja",
        value: i.is_permanently_employed ? "Na neodređeno" : "Na određeno",
        subtext: i.is_permanently_employed
          ? "Visoka stabilnost"
          : "Dodatna provera",
        icon: Briefcase,
        isHighlight: i.is_permanently_employed,
      },
    ];
  }

  return [];
};
