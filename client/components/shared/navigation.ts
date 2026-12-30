import {
  LayoutDashboard,
  User,
  FileText,
  Users,
  Handshake,
  Gauge,
  Tags,
  Wrench,
  TrendingUp,
  PlusCircle,
  Landmark,
  Megaphone,
  WalletCards,
  GitCompare,
  PieChart,
  Car,
  Calculator,
  ChartColumn,
  HandCoins,
  Inbox,
  ListChecks,
  Send,
  PiggyBank,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/context/AuthContext";
import { isClientRole } from "@/lib/roles";

export interface NavigationLink {
  name: string;
  href: string;
  icon: LucideIcon;
}

type Role = `${UserRole}` | undefined;

const ADMIN_LINKS: NavigationLink[] = [
  { name: "Pregled", href: "/admin", icon: LayoutDashboard },
  { name: "Statistika", href: "/admin/statistika", icon: ChartColumn },

  { name: "Korisnici", href: "/admin/users", icon: Users },
  { name: "Partneri", href: "/admin/partneri", icon: Handshake },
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

const SALON_LINKS: NavigationLink[] = [
  { name: "Vaša strana", href: "/partner/strana", icon: Megaphone },
  { name: "Statistika", href: "/partner/statistika", icon: ChartColumn },
  { name: "Nalog", href: "/partner/nalog", icon: User },
];

const PARTNER_LINKS: NavigationLink[] = [
  { name: "Ponude", href: "/partner", icon: WalletCards },
  { name: "Upiti", href: "/partner/upiti", icon: Inbox },
  ...SALON_LINKS,
];

const CLIENT_LINKS: NavigationLink[] = [
  { name: "Pregled", href: "/dashboard", icon: LayoutDashboard },
  { name: "Moj plan", href: "/dashboard/plan", icon: ListChecks },
  {
    name: "Moje finansiranje",
    href: "/dashboard/finansiranje",
    icon: HandCoins,
  },
  { name: "Moji upiti", href: "/dashboard/upiti", icon: Send },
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
  // Administrator i partner nemaju simulacije (`proxy.ts` ih vraća na nalog).
  return role && !isClientRole(role)
    ? links
    : [
        ...links,
        { name: "Simulacije", href: "/simulations", icon: Calculator },
      ];
}

/** Strana partnera ima svoje zaglavlje, bez menija platforme. */
export const isPartnerPage = (pathname: string) => pathname.startsWith("/p/");

/** Bočni meni postoji samo na nalogu i u admin panelu, ne i tokom kupovine. */
export const hasSidebar = (pathname: string) =>
  /^\/(dashboard|admin|partner)(\/|$)/.test(pathname);

/** Linkovi bočnog menija (fizička i pravna lica imaju isti meni). */
export function getSidebarLinks(role: Role): NavigationLink[] {
  if (role === "admin") return ADMIN_LINKS;
  if (role === "salon") return SALON_LINKS;
  return role === "partner" ? PARTNER_LINKS : CLIENT_LINKS;
}
