import type { ReactNode } from "react";

interface PanelProps {
  title: string;
  id?: string;
  className?: string;
  children: ReactNode;
}

/** Celina strane na mekoj podlozi, bez okvira. */
export function Panel({ title, id, className = "", children }: PanelProps) {
  return (
    <section
      id={id}
      className={`min-w-0 scroll-mt-24 bg-muted px-5 py-6 sm:px-9 sm:py-8 ${className}`}
    >
      <h2 className="text-2xl leading-tight font-extrabold tracking-tight">
        {title}
      </h2>
      {children}
    </section>
  );
}
