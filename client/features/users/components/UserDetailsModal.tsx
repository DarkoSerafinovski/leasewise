import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { LoadingBlock } from "@/features/admin/components/admin-ui";
import { roleLabel } from "@/features/admin/role-label";
import { isClientRole } from "@/lib/roles";
import { DocumentFileButton } from "@/features/documents/components/DocumentFileButton";
import { DocumentReview } from "@/features/documents/components/DocumentReview";
import {
  contractLabel,
  EMPLOYMENT_LABELS,
  vatLabel,
} from "@/features/profile/labels";
import type { EmploymentStatus } from "@/features/profile/types/profile";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate, formatMoney, formatNumber } from "@/lib/format";
import { useToggleUserStatus, useUserDetail } from "../hooks/useUsers";
import type { UserDetail, UserDocument } from "../types/Users";
import { userName } from "../user-name";

const DOCUMENT_STATUS: Record<string, [label: string, className: string]> = {
  verified: ["Provereno", "text-success"],
  pending: ["Čeka proveru", ""],
  rejected: ["Odbijeno", "text-danger"],
};

type Row = [label: string, value: ReactNode];

const formatOptional = (value: string | null) =>
  value === null ? "Nije uneto" : formatMoney(value);

function profileRows(user: UserDetail): Row[] {
  const { individualProfile: person, businessProfile: company } = user;
  if (company) {
    return [
      ["PIB", company.pib],
      ["Matični broj", company.registration_number],
      ["Osnovana", company.founded_date && formatDate(company.founded_date)],
      ["Godišnji prihod", formatMoney(company.annual_revenue)],
      ["EBITDA", formatMoney(company.ebitda)],
      ["Neto dobit", formatOptional(company.net_profit)],
      ["Postojeće mesečne rate", formatMoney(company.external_monthly_debt)],
      ["Limit kartica i minusa", formatMoney(company.credit_limits)],
      ["Novac na računima", formatOptional(company.savings)],
      ["U sistemu PDV-a", vatLabel(company.is_tax_payer)],
    ];
  }
  if (!person) return [];

  const rows: Row[] = [
    [
      "Status",
      EMPLOYMENT_LABELS[person.employment_status as EmploymentStatus] ??
        person.employment_status,
    ],
  ];
  if (person.employment_status !== "unemployed") {
    rows.push(["Ugovor", contractLabel(person.is_permanently_employed)]);
    if (person.employment_start_date) {
      rows.push(["Radi od", formatDate(person.employment_start_date)]);
    }
  }
  rows.push(
    ["Mesečni prihod", formatMoney(person.monthly_net_income)],
    ["Postojeće mesečne rate", formatMoney(person.external_monthly_debt)],
    ["Limit kartica i minusa", formatMoney(person.credit_limits)],
    ["Ušteđevina", formatOptional(person.savings)],
  );
  return rows;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="text-xl font-extrabold tracking-tight">{title}</h3>
      <div className="mt-2 border-t-2 border-foreground">{children}</div>
    </section>
  );
}

function DocumentItem({
  document,
  declaredIncome,
  role,
}: {
  document: UserDocument;
  declaredIncome: number;
  role: string;
}) {
  const [label, className] = DOCUMENT_STATUS[document.status] ?? [
    document.status,
    "",
  ];
  return (
    <li className="border-b border-border py-3">
      <strong>{document.type?.name ?? "Dokument"}</strong>
      <p className="text-subtle">
        <span className={`font-semibold ${className}`}>{label}</span>, poslato{" "}
        {formatDate(document.uploaded_at)}
      </p>
      {document.status === "rejected" && document.rejection_reason && (
        <p>Razlog: {document.rejection_reason}</p>
      )}
      {document.original_name && (
        <DocumentFileButton
          documentId={document.id}
          label={document.original_name}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-left font-bold underline decoration-2 underline-offset-4 [overflow-wrap:anywhere] hover:decoration-4 disabled:opacity-60"
        />
      )}
      {document.status === "pending" && (
        <div className="mt-3">
          <DocumentReview
            documentId={document.id}
            provesIncome={document.type?.proves_income ?? false}
            declaredIncome={declaredIncome || null}
            role={role}
          />
        </div>
      )}
    </li>
  );
}

function UserDetails({ user }: { user: UserDetail }) {
  const toggle = useToggleUserStatus();
  const { documents, investmentProfile: risk } = user;
  const declaredIncome = Number(
    user.individualProfile?.monthly_net_income ??
      user.businessProfile?.ebitda ??
      0,
  );
  const rows: Row[] = [
    ["Email", user.email],
    ["Vrsta naloga", roleLabel(user.role)],
    ["Registracija", formatDate(user.created_at)],
    ...(user.provider ? [["Kuća", user.provider.name] as Row] : []),
    ...(user.salonPage ? [["Salon", user.salonPage.salon_name] as Row] : []),
    ...profileRows(user),
  ];

  return (
    <div className="space-y-8">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-lg">
            Nalog je{" "}
            <strong className={user.isActive ? "text-success" : "text-danger"}>
              {user.isActive ? "uključen" : "isključen"}
            </strong>
            {!user.isActive && ", pa korisnik ne može da se prijavi"}.
          </p>
          <Button
            variant="outline"
            onClick={() => toggle.mutate(user.id)}
            isLoading={toggle.isPending}
          >
            {user.isActive ? "Isključite nalog" : "Uključite nalog"}
          </Button>
        </div>
        {toggle.error && (
          <p role="alert" className="mt-3 font-semibold text-danger">
            {getApiErrorMessage(toggle.error, "Stanje naloga nije promenjeno.")}
          </p>
        )}
      </div>

      <Section title="Podaci">
        <dl>
          {rows.map(([label, value]) => (
            <div
              key={label}
              className="flex flex-wrap justify-between gap-x-6 border-b border-border py-2.5"
            >
              <dt className="text-subtle">{label}</dt>
              <dd className="font-bold [overflow-wrap:anywhere]">
                {value || "-"}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      {isClientRole(user.role) && (
        <>
          <Section title="Dokumenti">
            {documents.length === 0 ? (
              <p className="py-3">Korisnik još nije poslao nijedan dokument.</p>
            ) : (
              <ul>
                {documents.map((document) => (
                  <DocumentItem
                    key={document.id}
                    document={document}
                    declaredIncome={declaredIncome}
                    role={user.role}
                  />
                ))}
              </ul>
            )}
          </Section>

          <Section title="Odnos prema riziku">
            {risk ? (
              <p className="py-3">
                <strong>{risk.risk_tolerance?.name}</strong>
                {risk.risk_tolerance &&
                  ` (rizik najviše ${formatNumber(risk.risk_tolerance.max_risk_score)})`}
                , iskustvo:{" "}
                <strong>{risk.experience_level?.name?.toLowerCase()}</strong>.
                {risk.last_test_date &&
                  ` Upitnik popunjen ${formatDate(risk.last_test_date)}`}
              </p>
            ) : (
              <p className="py-3">Korisnik nije popunio upitnik o riziku.</p>
            )}
          </Section>
        </>
      )}
    </div>
  );
}

interface UserDetailsModalProps {
  userId: string;
  onClose: () => void;
}

export function UserDetailsModal({ userId, onClose }: UserDetailsModalProps) {
  const { data: user, error, isPending } = useUserDetail(userId);
  return (
    <Modal title={user ? userName(user) : "Korisnik"} onClose={onClose}>
      {isPending && <LoadingBlock />}
      {error && (
        <p role="alert" className="font-semibold text-danger">
          {getApiErrorMessage(error, "Podatke nije moguće učitati.")}
        </p>
      )}
      {user && <UserDetails user={user} />}
    </Modal>
  );
}
