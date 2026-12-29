import { formatDate, formatMoney } from "@/lib/format";
import { contractLabel, EMPLOYMENT_LABELS, vatLabel } from "../labels";
import type { UserProfileResponse } from "../types/profile";

type Row = [label: string, value: string];

function getRows({
  email: address,
  email_confirmed_at: confirmedAt,
  individualProfile: person,
  businessProfile: company,
}: UserProfileResponse): { main: Row[]; account: Row[] } {
  const email = confirmedAt ? address : `${address} (nije potvrđen)`;
  if (company) {
    return {
      main: [
        ["Godišnji prihod", formatMoney(company.annual_revenue)],
        ["U sistemu PDV-a", vatLabel(company.is_tax_payer)],
      ],
      account: [
        ["Naziv firme", company.company_name],
        ["PIB", company.pib],
        ["Matični broj", company.registration_number],
        ["Email", email],
      ],
    };
  }
  if (!person) return { main: [], account: [["Email", email]] };

  const main: Row[] = [["Status", EMPLOYMENT_LABELS[person.employment_status]]];
  if (person.employment_status !== "unemployed") {
    main.push(["Ugovor", contractLabel(person.is_permanently_employed)]);
    if (person.employment_start_date) {
      main.push(["Radite od", formatDate(person.employment_start_date)]);
    }
  }
  return {
    main,
    account: [
      ["Ime i prezime", `${person.first_name} ${person.last_name}`],
      ["Email", email],
    ],
  };
}

function DetailList({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <section>
      <h2 className="text-2xl font-extrabold tracking-tight">{title}</h2>
      <dl className="mt-3 border-t-2 border-foreground">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="flex flex-wrap justify-between gap-x-6 border-b border-border py-3"
          >
            <dt className="text-subtle">{label}</dt>
            <dd className="font-bold [overflow-wrap:anywhere]">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function AccountDetails({ profile }: { profile: UserProfileResponse }) {
  const { main, account } = getRows(profile);
  return (
    <div className="grid items-start gap-10 lg:grid-cols-2">
      {main.length > 0 && (
        <DetailList
          title={profile.businessProfile ? "Poslovanje" : "Zaposlenje"}
          rows={main}
        />
      )}
      <div>
        <DetailList title="Nalog" rows={account} />
        <p className="mt-3 text-subtle">Ovi podaci se ne mogu menjati.</p>
      </div>
    </div>
  );
}
