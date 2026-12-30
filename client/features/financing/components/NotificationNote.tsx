import Link from "next/link";
import { useNotifications } from "../hooks/useNotifications";
import { getNotificationPage } from "../notification-pages";

/** Najnovije nepročitano obaveštenje, na pregledu. */
export function NotificationNote() {
  const { data } = useNotifications();
  const latest = data?.items.find(({ isRead }) => !isRead);
  if (!data?.unread || !latest) return null;
  const page = getNotificationPage(latest, undefined);

  return (
    <section className="flex flex-wrap items-center justify-between gap-4 bg-brand-soft px-5 py-4 sm:px-9">
      <div className="max-w-prose">
        <h2 className="text-xl font-extrabold tracking-tight">
          {latest.title}
        </h2>
        <p className="text-subtle">{latest.body}</p>
      </div>
      <Link
        href={page.href}
        className="inline-flex h-12 items-center bg-primary px-6 font-bold text-primary-foreground hover:bg-primary-hover"
      >
        {page.label}
      </Link>
    </section>
  );
}
