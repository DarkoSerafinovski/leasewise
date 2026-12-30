"use client";

import { formatDate } from "@/lib/format";
import {
  useNotifications,
  useReadNotifications,
} from "../hooks/useNotifications";
import { getScope, type NotificationScope } from "../notification-pages";

/** Poslednja obaveštenja za ovu stranu, koja time postaju pročitana. */
export function NotificationsSection({ scope }: { scope: NotificationScope }) {
  const { data } = useNotifications();
  useReadNotifications(scope);
  const items = data?.items.filter((item) => getScope(item) === scope) ?? [];

  if (items.length === 0) return null;

  return (
    <section>
      <h2 className="text-2xl font-extrabold tracking-tight">Obaveštenja</h2>
      <ul className="mt-3 border-t-2 border-foreground">
        {items.map((item) => (
          <li key={item.id} className="border-b border-border py-4">
            <h3 className="text-lg font-bold">
              {!item.isRead && (
                <span className="mr-2 bg-primary px-2 py-0.5 text-sm text-primary-foreground">
                  Novo
                </span>
              )}
              {item.title}
            </h3>
            <p className="mt-1 max-w-prose">{item.body}</p>
            <p className="mt-1 text-sm text-subtle">
              {formatDate(item.createdAt)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
