"use client";

import { useState } from "react";
import { Building2, User, Users, type LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/Input";
import {
  CheckboxField,
  RowIcon,
  Segmented,
} from "@/features/admin/components/admin-ui";
import { ResourceView } from "@/features/admin/components/ResourceView";
import {
  loadList,
  useAdminResource,
} from "@/features/admin/hooks/useAdminResource";
import type {
  DocumentAudience,
  DocumentType,
} from "@/features/documents/types/document";
import { queryKeys } from "@/lib/query-keys";

type DocumentTypeDto = Omit<DocumentType, "id">;

const AUDIENCE_LABELS: Record<DocumentAudience, string> = {
  all: "Svi",
  individual: "Fizička lica",
  business: "Firme",
};

const AUDIENCE_ICONS: Record<DocumentAudience, LucideIcon> = {
  all: Users,
  individual: User,
  business: Building2,
};

function AudienceField({ initial }: { initial: DocumentAudience }) {
  const [audience, setAudience] = useState(initial);
  return (
    <Segmented
      legend="Ko ga šalje"
      name="audience"
      options={AUDIENCE_LABELS}
      value={audience}
      onChange={setAudience}
    />
  );
}

export default function DocumentTypesView() {
  const resource = useAdminResource<DocumentType, DocumentTypeDto>({
    name: "document-types",
    load: loadList("/documents/types"),
    createUrl: "/documents/types",
    alsoInvalidate: [queryKeys.documents.all],
  });

  return (
    <ResourceView
      title="Vrste dokumenata"
      lead="Spisak koji korisnici vide na svojoj strani sa dokumentima."
      addLabel="Nova vrsta dokumenta"
      editTitle="Izmena vrste"
      emptyText="Još nema vrsta dokumenata."
      resource={resource}
      getName={(item) => item.name}
      renderDetails={(item) => (
        <>
          {AUDIENCE_LABELS[item.audience]}
          {item.proves_income && ", potvrđuje prihod sa profila"}
        </>
      )}
      renderLeading={(item) => <RowIcon icon={AUDIENCE_ICONS[item.audience]} />}
      renderAside={(item) =>
        item.is_mandatory ? (
          <strong>Obavezno</strong>
        ) : (
          <span className="text-subtle">Po želji</span>
        )
      }
      renderFields={(item) => (
        <>
          <Input
            label="Naziv"
            name="name"
            defaultValue={item?.name}
            required
            placeholder="Lična karta"
          />
          <Input
            label="Oznaka (velika slova, brojevi i donja crta)"
            name="code"
            defaultValue={item?.code}
            required
            pattern="[A-Z0-9_]+"
            title="Velika slova bez kvačica, brojevi i donja crta"
            placeholder="ID_CARD"
          />
          <AudienceField initial={item?.audience ?? "all"} />
          <CheckboxField
            name="is_mandatory"
            defaultChecked={item?.is_mandatory}
          >
            Obavezan dokument
          </CheckboxField>
          <CheckboxField
            name="proves_income"
            defaultChecked={item?.proves_income}
          >
            Potvrđuje prihod sa profila
          </CheckboxField>
        </>
      )}
      toDto={(form) => ({
        name: String(form.get("name")).trim(),
        code: String(form.get("code")).trim(),
        audience: form.get("audience") as DocumentAudience,
        is_mandatory: form.has("is_mandatory"),
        proves_income: form.has("proves_income"),
      })}
    />
  );
}
