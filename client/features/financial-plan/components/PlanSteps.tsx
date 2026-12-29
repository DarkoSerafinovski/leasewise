import type { FinancialPlan } from "../types/financial-plan";

/** Šta uraditi i kada, od potpisa do poslednje rate. */
export function PlanSteps({ steps }: { steps: FinancialPlan["steps"] }) {
  return (
    <section>
      <h2 className="text-3xl font-extrabold tracking-tight">
        Šta da uradite, po redu
      </h2>
      <ol className="mt-6">
        {steps.map(({ when, title, text }, index) => {
          // Isto vreme se ne ponavlja uz svaki korak.
          const isRepeated = steps[index - 1]?.when === when;
          return (
            <li
              key={`${when} ${title}`}
              className="grid gap-x-6 sm:grid-cols-[9rem_1fr]"
            >
              <p
                className={`font-semibold text-subtle ${isRepeated ? "hidden sm:invisible sm:block" : "pb-2 sm:pb-0"}`}
              >
                {when}
              </p>
              <div className="relative border-l-4 border-primary pb-8 pl-6">
                <h3 className="text-xl leading-tight font-extrabold tracking-tight">
                  {title}
                </h3>
                <p className="mt-1 max-w-prose">{text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
