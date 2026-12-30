import type { ReactNode } from "react";
import { formatNumber } from "@/lib/format";

export interface CountsRow {
  id: string;
  title: ReactNode;
  note?: string;
  /** `null` je „ne postoji“, a ne nula. */
  counts: (number | null)[];
}

/** Na telefonu je svaki red blok sa nazivom uz svaki broj. */
export function CountsTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: string[];
  rows: CountsRow[];
}) {
  return (
    <table className="block w-full md:table">
      <caption className="sr-only">{caption}</caption>
      <thead className="sr-only md:not-sr-only md:table-header-group">
        <tr className="border-b-2 border-foreground text-subtle">
          {["Naziv", ...columns].map((column, index) => (
            <th
              key={column}
              scope="col"
              className={`pb-2 font-semibold ${index === 0 ? "text-left" : "pl-6 text-right"}`}
            >
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="block border-t-2 border-foreground md:table-row-group md:border-t-0">
        {rows.map(({ id, title, note, counts }) => (
          <tr
            key={id}
            className="grid grid-cols-2 gap-x-6 border-b border-border py-4 md:table-row md:py-0"
          >
            <th
              scope="row"
              className="col-span-2 pb-2 text-left text-lg leading-snug font-bold md:py-4"
            >
              {title}
              {note && (
                <span className="block text-base font-normal text-subtle">
                  {note}
                </span>
              )}
            </th>
            {counts.map((count, index) => (
              <td
                key={columns[index]}
                className="flex justify-between gap-3 py-1 text-right text-lg font-bold tabular-nums md:table-cell md:py-4 md:pl-6"
              >
                <span
                  aria-hidden="true"
                  className="text-base font-normal text-subtle md:hidden"
                >
                  {columns[index]}
                </span>
                {count === null ? (
                  <span className="font-normal text-subtle">
                    <span aria-hidden="true">–</span>
                    <span className="sr-only">nema</span>
                  </span>
                ) : (
                  formatNumber(count)
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
