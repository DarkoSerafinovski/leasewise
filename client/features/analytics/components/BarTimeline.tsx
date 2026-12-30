"use client";

import { useState, type PointerEvent } from "react";
import { formatDate, formatNumber } from "@/lib/format";
import type { TimelineBar } from "../types";
import styles from "./analytics.module.css";

const describe = ({ from, to }: TimelineBar) =>
  from === to ? formatDate(from) : `${formatDate(from)} – ${formatDate(to)}`;

/** Jedan stubić po danu ili nedelji; bira se mišem, prstom ili strelicama. */
export function BarTimeline({
  title,
  bars,
}: {
  title: string;
  bars: TimelineBar[];
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const last = bars.length - 1;
  const highest = Math.max(...bars.map(({ count }) => count));
  const total = bars.reduce((sum, { count }) => sum + count, 0);
  // Posle promene perioda stubića može da bude manje.
  const active = selected !== null ? bars[selected] : undefined;

  const followPointer = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const share = (event.clientX - box.left) / box.width;
    setSelected(Math.min(Math.max(Math.floor(share * bars.length), 0), last));
  };

  return (
    <figure>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6">
        <h3 className="text-lg font-bold">{title}</h3>
        <p>
          <span className="text-subtle">
            {active ? describe(active) : "Ceo period"}
          </span>{" "}
          <strong className="tabular-nums">
            {formatNumber(active ? active.count : total)}
          </strong>
        </p>
      </figcaption>
      {total === 0 ? (
        <p className="mt-3 border-t border-border pt-3 text-subtle">
          U ovom periodu nema ničega za prikaz.
        </p>
      ) : (
        <>
          <div className={styles.timeline}>
            <span className={styles.highest} aria-hidden="true">
              {formatNumber(highest)}
            </span>
            <div
              className={styles.bars}
              onPointerMove={followPointer}
              onPointerLeave={() => setSelected(null)}
            >
              {bars.map(({ from, count }, index) => (
                <span
                  key={from}
                  aria-hidden="true"
                  data-active={index === selected}
                  style={{ height: `${(count / highest) * 100}%` }}
                />
              ))}
              <input
                type="range"
                min={0}
                max={last}
                value={Math.min(selected ?? last, last)}
                aria-label={`${title}: izaberite ${bars[0].from === bars[0].to ? "dan" : "nedelju"}`}
                aria-valuetext={`${describe(active ?? bars[last])}: ${(active ?? bars[last]).count}`}
                onChange={(event) => setSelected(Number(event.target.value))}
              />
            </div>
          </div>
          <div
            aria-hidden="true"
            className="mt-1.5 flex justify-between text-sm text-subtle"
          >
            <span>{formatDate(bars[0].from)}</span>
            <span>{formatDate(bars[last].to)}</span>
          </div>
        </>
      )}
    </figure>
  );
}
