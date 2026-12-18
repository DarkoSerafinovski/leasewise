"use client";

import React, { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Plus, Tag } from "lucide-react";

interface CreateFeatureFormProps {
  onCreateFeature: (name: string, targetType: string) => Promise<void> | void;
  loading?: boolean;
}

export const CreateFeatureForm: React.FC<CreateFeatureFormProps> = ({
  onCreateFeature,
  loading = false,
}) => {
  const [name, setName] = useState("");
  const [targetType, setTargetType] = useState("vehicle_equipment");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    await onCreateFeature(name.trim(), targetType);
    setName("");
  };

  const targetTypeOptions = [
    { value: "vehicle_equipment", label: "Vozilo" },
    { value: "property_feature", label: "Objekat" },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 lg:p-8 shadow-sm space-y-6 text-slate-900">
      <div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Tag className="h-5 w-5 text-cyan-600" />
          Kreiraj novu karakteristiku
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Unesite naziv karakteristike i izaberite da li se odnosi na vozilo ili
          objekat.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-6 w-full min-w-0">
            <Input
              label="Naziv karakteristike"
              value={name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setName(e.target.value)
              }
              placeholder="npr. Grejanje sedišta, Klimatizacija..."
              required
            />
          </div>

          <div className="md:col-span-4 w-full min-w-0">
            <Select
              label="Tip imovine"
              options={targetTypeOptions}
              value={targetType}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                setTargetType(e.target.value)
              }
            />
          </div>

          <div className="md:col-span-2 flex justify-end">
            <Button
              type="submit"
              disabled={loading || !name.trim()}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold h-10.5 flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-xs"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  <span>Dodaj</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};
