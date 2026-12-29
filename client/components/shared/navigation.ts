import {
  LayoutDashboard,
  User,
  FileText,
  Users,
  Gauge,
  Tags,
  Wrench,
  TrendingUp,
  PlusCircle,
  Landmark,
  WalletCards,
  GitCompare,
  PieChart,
  Car,
  Calculator,
  HandCoins,
  ListChecks,
  PiggyBank,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/context/AuthContext";

export interface NavigationLink {
  name: string;
  href: string;
  icon: LucideIcon;
}

type Role = `${UserRole}` | undefined;

const ADMIN_LINKS: NavigationLink[] = [
  { name: "Pregled", href: "/admin", icon: LayoutDashboard },

  { name: "Korisnici", href: "/admin/users", icon: Users },
  {
    name: "Dokumenti na čekanju",
    href: "/admin/pending-documents",
    icon: FileText,
  },
  {
    name: "Vrste dokumenata",
    href: "/admin/documents",
    icon: FileText,
  },
  {
    name: "Nivoi rizika",
    href: "/admin/levels",
    icon: Gauge,
  },
  {
    name: "Oprema vozila",
    href: "/admin/features",
    icon: Tags,
  },
  {
    name: "Vrste održavanja",
    href: "/admin/maintenances",
    icon: Wrench,
  },
  {
    name: "Pad vrednosti",
    href: "/admin/market",
    icon: TrendingUp,
  },
  {
    name: "Novo vozilo",
    href: "/admin/assets",
    icon: PlusCircle,
  },
  {
    name: "Finansijski proizvodi",
    href: "/admin/financial-products",
    icon: WalletCards,
  },
  {
    name: "Referentne stope",
    href: "/admin/index-rates",
    icon: TrendingUp,
  },
  {
    name: "Provajderi",
    href: "/admin/providers",
    icon: Landmark,
  },
  {
    name: "Tržišni instrumenti",
    href: "/admin/investments",
    icon: TrendingUp,
  },
  {
    name: "Tržišne korelacije",
    href: "/admin/correlations",
    icon: GitCompare,
  },
];

const CLIENT_LINKS: NavigationLink[] = [
  { name: "Pregled", href: "/dashboard", icon: LayoutDashboard },
  { name: "Moj plan", href: "/dashboard/plan", icon: ListChecks },
  {
    name: "Moje finansiranje",
    href: "/dashboard/finansiranje",
    icon: HandCoins,
  },
  { name: "Moj profil", href: "/dashboard/profile", icon: User },
  { name: "Dokumenti", href: "/dashboard/documents", icon: FileText },
  {
    name: "Portfoliji",
    href: "/dashboard/portfolios",
    icon: PieChart,
  },
  {
    name: "Tržišni instrumenti",
    href: "/dashboard/investments",
    icon: TrendingUp,
  },
  {
    name: "Tržišne korelacije",
    href: "/dashboard/correlations",
    icon: GitCompare,
  },
];

/** Linkovi gornje trake. */
export function getMainLinks(role: Role): NavigationLink[] {
  const links = [
    { name: "Vozila", href: "/assets", icon: Car },
    { name: "Koji auto mogu", href: "/koji-auto", icon: PiggyBank },
    { name: "Kalkulator", href: "/kalkulator", icon: Gauge },
  ];
  // Administrator nema svoje simulacije (`proxy.ts` ga vraća na admin panel).
  return role === "admin"
    ? links
    : [
        ...links,
        { name: "Simulacije", href: "/simulations", icon: Calculator },
      ];
}

/** Bočni meni postoji samo na nalogu i u admin panelu, ne i tokom kupovine. */
export const hasSidebar = (pathname: string) =>
  /^\/(dashboard|admin)(\/|$)/.test(pathname);

/** Linkovi bočnog menija (fizička i pravna lica imaju isti meni). */
export function getSidebarLinks(role: Role): NavigationLink[] {
  return role === "admin" ? ADMIN_LINKS : CLIENT_LINKS;
}
