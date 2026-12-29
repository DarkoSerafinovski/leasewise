interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

/** Brojevi strana, sa `null` na mestu preskočenih. */
function getPageNumbers(current: number, total: number): (number | null)[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, null, total];
  if (current >= total - 2) return [1, null, total - 2, total - 1, total];
  return [1, null, current, null, total];
}

const BUTTON =
  "h-11 min-w-11 cursor-pointer border px-3 font-semibold transition-colors disabled:cursor-default";
const IDLE =
  "border-input bg-card hover:border-foreground disabled:opacity-40 disabled:hover:border-input";

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className = "",
}: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Strane"
      className={`flex flex-wrap items-center justify-between gap-4 py-5 ${className}`}
    >
      <p className="text-subtle">
        Strana <strong className="text-foreground">{currentPage}</strong> od{" "}
        <strong className="text-foreground">{totalPages}</strong>
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={`${BUTTON} ${IDLE}`}
        >
          Prethodna
        </button>
        <div className="hidden items-center gap-2 sm:flex">
          {getPageNumbers(currentPage, totalPages).map((page, index) =>
            page === null ? (
              <span key={`razmak-${index}`} className="px-1 text-subtle">
                ...
              </span>
            ) : (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                aria-current={page === currentPage ? "page" : undefined}
                aria-label={`Strana ${page}`}
                className={`${BUTTON} ${
                  page === currentPage
                    ? "border-primary bg-primary text-primary-foreground"
                    : IDLE
                }`}
              >
                {page}
              </button>
            ),
          )}
        </div>
        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`${BUTTON} ${IDLE}`}
        >
          Sledeća
        </button>
      </div>
    </nav>
  );
}
