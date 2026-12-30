import type { NotificationItem } from "./types/financing";

export type NotificationScope = "financing" | "inquiries";

export const getScope = ({ type }: NotificationItem): NotificationScope =>
  type.startsWith("inquiry") ? "inquiries" : "financing";

/** Strana na kojoj se obaveštenje čita. */
export function getNotificationPage(
  item: NotificationItem | undefined,
  role: string | undefined,
): { href: string; label: string } {
  if (role === "partner") {
    return { href: "/partner/upiti", label: "Pogledajte upite" };
  }
  return item && getScope(item) === "inquiries"
    ? { href: "/dashboard/upiti", label: "Pogledajte upit" }
    : { href: "/dashboard/finansiranje", label: "Pogledajte obračun" };
}
