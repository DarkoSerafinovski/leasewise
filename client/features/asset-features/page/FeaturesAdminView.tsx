"use client";

import { Input } from "@/components/ui/Input";
import { ResourceView } from "@/features/admin/components/ResourceView";
import {
  loadList,
  useAdminResource,
} from "@/features/admin/hooks/useAdminResource";
import type { Feature } from "@/features/assets-catalog/types/assets";
import { queryKeys } from "@/lib/query-keys";

export default function FeaturesAdminView() {
  const resource = useAdminResource<
    Feature,
    { name: string; category: string }
  >({
    name: "features",
    load: loadList("/assets/features?category=vehicle_equipment"),
    createUrl: "/assets/features",
    updateMethod: "put",
    alsoInvalidate: [queryKeys.assets.all],
  });

  return (
    <ResourceView
      title="Oprema vozila"
      lead="Oprema koja može da se doda vozilu. Cena se unosi posebno, za svako vozilo."
      addLabel="Nova oprema"
      editTitle="Izmena opreme"
      emptyText="Još nema unete opreme."
      resource={resource}
      getName={(item) => item.name}
      renderFields={(item) => (
        <Input
          label="Naziv"
          name="name"
          defaultValue={item?.name}
          required
          placeholder="Grejanje sedišta"
        />
      )}
      toDto={(form) => ({
        name: String(form.get("name")).trim(),
        category: "vehicle_equipment",
      })}
    />
  );
}
