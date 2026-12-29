"use client";

import { useEffect } from "react";
import { formatDate } from "@/lib/format";
import {
  useMarkNotificationsRead,
  useNotifications,
} from "../hooks/useNotifications";

/** Poslednja obaveštenja. Otvaranje strane ih označava kao pročitana. */
export function NotificationsSection() {
  const { data } = useNotifications();
  const { mutate: markRead } = useMarkNotificationsRead();
  const hasUnread = !!data?.unread;

  useEffect(() => {
    if (hasUnread) markRead();
  }, [hasUnread, markRead]);

  if (!data || data.items.length === 0) return null;

  return (
    <section>
      <h2 className="text-2xl font-extrabold tracking-tight">Obaveštenja</h2>
      <ul className="mt-3 border-t-2 border-foreground">
        {data.items.map((item) => (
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
