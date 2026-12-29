"use client";

import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ResourceView } from "@/features/admin/components/ResourceView";
import {
  loadList,
  useAdminResource,
} from "@/features/admin/hooks/useAdminResource";
import type { MaintenanceType } from "@/features/edit-asset/types/features";
import { queryKeys } from "@/lib/query-keys";

type MaintenanceTypeDto = Pick<
  MaintenanceType,
  "name" | "target_type" | "description"
>;

export default function MaintenanceTypesAdminView() {
  const resource = useAdminResource<MaintenanceType, MaintenanceTypeDto>({
    name: "maintenance-types",
    load: loadList("/maintenances/types?targetType=vehicle"),
    createUrl: "/maintenances/types",
    updateMethod: "put",
    alsoInvalidate: [queryKeys.assets.all],
  });

  return (
    <ResourceView
      title="Vrste održavanja"
      lead="Servisi i troškovi koji se dodaju vozilu i ulaze u ukupnu cenu držanja."
      addLabel="Nova vrsta održavanja"
      editTitle="Izmena održavanja"
      emptyText="Još nema vrsta održavanja."
      resource={resource}
      getName={(item) => item.name}
      renderDetails={(item) => item.description}
      renderFields={(item) => (
        <>
          <Input
            label="Naziv"
            name="name"
            defaultValue={item?.name}
            required
            placeholder="Mali servis"
          />
          <Select
            label="Važi za"
            name="target_type"
            defaultValue={item?.target_type ?? "vehicle"}
            options={[
              { value: "vehicle", label: "Vozila" },
              { value: "general", label: "Sve" },
            ]}
          />
          <Input
            label="Opis (nije obavezno)"
            name="description"
            defaultValue={item?.description ?? ""}
          />
        </>
      )}
      toDto={(form) => ({
        name: String(form.get("name")).trim(),
        target_type: String(form.get("target_type")),
        description: String(form.get("description")).trim(),
      })}
    />
  );
}
