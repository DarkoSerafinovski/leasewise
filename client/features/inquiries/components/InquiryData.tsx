import type { InquirySection } from "../types/inquiry";

const CONTACT_LINKS: Record<string, string> = {
  email: "mailto:",
  phone: "tel:",
};

/** Podaci iz upita, isti pre slanja i kasnije u spisku. */
export function InquiryData({
  sections,
  linkContacts = false,
}: {
  sections: InquirySection[];
  /** Kod kuće: email i telefon se otvaraju jednim klikom. */
  linkContacts?: boolean;
}) {
  return (
    <div className="space-y-6">
      {sections.map(({ key, title, rows }) => (
        <section key={key}>
          <h3 className="border-b-2 border-foreground pb-2 text-lg font-extrabold">
            {title}
          </h3>
          {key === "message" ? (
            <p className="py-2.5 [overflow-wrap:anywhere] whitespace-pre-line">
              {rows[0]?.value}
            </p>
          ) : (
            <dl>
              {rows.map((row) => (
                <div
                  key={row.key}
                  className="flex justify-between gap-6 border-b border-border py-2.5"
                >
                  <dt className="text-subtle">{row.label}</dt>
                  <dd className="max-w-[65%] shrink-0 text-right font-bold wrap-break-word">
                    {linkContacts && CONTACT_LINKS[row.key] ? (
                      <a
                        href={`${CONTACT_LINKS[row.key]}${row.value.replace(/\s/g, "")}`}
                        className="underline underline-offset-4"
                      >
                        {row.value}
                      </a>
                    ) : (
                      row.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      ))}
    </div>
  );
}
