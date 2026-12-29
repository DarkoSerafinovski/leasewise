interface PriceListItem {
  key: string | number;
  name: string;
  detail?: string;
  price: string;
}

interface PriceListProps {
  title: string;
  emptyText: string;
  items: PriceListItem[];
}

/** Stavke vozila sa cenom: oprema, servisi i osiguranje. */
export function PriceList({ title, emptyText, items }: PriceListProps) {
  return (
    <section>
      <h2 className="text-2xl font-extrabold">{title}</h2>
      <ul className="mt-3 border-t-2 border-foreground">
        {items.map(({ key, name, detail, price }) => (
          <li
            key={key}
            className="flex justify-between gap-4 border-b border-border py-3"
          >
            <div>
              <p className="font-semibold">{name}</p>
              {detail && <p className="text-sm text-subtle">{detail}</p>}
            </div>
            <p className="font-bold whitespace-nowrap">{price}</p>
          </li>
        ))}
        {items.length === 0 && (
          <li className="border-b border-border py-3 text-subtle">
            {emptyText}
          </li>
        )}
      </ul>
    </section>
  );
}
