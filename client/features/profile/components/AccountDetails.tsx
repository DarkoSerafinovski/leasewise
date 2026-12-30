import { Panel } from "@/components/ui/Panel";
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

function DetailList({ rows }: { rows: Row[] }) {
  return (
    <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt className="text-subtle">{label}</dt>
          <dd className="text-lg leading-snug font-bold [overflow-wrap:anywhere]">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function AccountDetails({ profile }: { profile: UserProfileResponse }) {
  const { main, account } = getRows(profile);
  return (
    <>
      {main.length > 0 && (
        <Panel title={profile.businessProfile ? "Poslovanje" : "Zaposlenje"}>
          <DetailList rows={main} />
        </Panel>
      )}
      <Panel title="Nalog" className={main.length > 0 ? "" : "lg:col-span-2"}>
        <DetailList rows={account} />
        <p className="mt-5 text-subtle">Ovi podaci se ne mogu menjati.</p>
      </Panel>
    </>
  );
}
