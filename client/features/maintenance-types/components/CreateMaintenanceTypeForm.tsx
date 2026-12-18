"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Wrench, Plus } from "lucide-react";

interface CreateMaintenanceTypeFormProps {
  onAddType: (dto: {
    name: string;
    target_type: string;
    description?: string;
  }) => Promise<void> | void;
  loading?: boolean;
}

export const CreateMaintenanceTypeForm: React.FC<
  CreateMaintenanceTypeFormProps
> = ({ onAddType, loading = false }) => {
  const [name, setName] = useState("");
  const [targetType, setTargetType] = useState("vehicle");
  const [description, setDescription] = useState("");

  const targetTypeOptions = [
    { value: "vehicle", label: "Vozilo" },
    { value: "property", label: "Objekat" },
    { value: "general", label: "Generalno (Sve)" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    await onAddType({
      name: name.trim(),
      target_type: targetType,
      description: description.trim() || undefined,
    });

    setName("");
    setDescription("");
    setTargetType("vehicle");
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 lg:p-8 shadow-sm space-y-6 text-slate-900">
      <div>
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Wrench className="h-5 w-5 text-cyan-600" />
          Novi tip održavanja
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Dodajte novu stavku u šifarnik troškova i održavanja imovine.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Naziv tipa održavanja *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="npr. Mali servis, Registracija..."
            required
          />

          <Select
            label="Ciljni tip *"
            options={targetTypeOptions}
            value={targetType}
            onChange={(e) => setTargetType(e.target.value)}
          />
        </div>

        <div>
          <Input
            label="Opis (opciono)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Kratak opis ili napomena..."
          />
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            disabled={loading || !name.trim()}
            className="bg-cyan-600 hover:bg-cyan-700 text-white font-semibold px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all disabled:opacity-50 shadow-xs"
          >
            <Plus className="h-4 w-4" />
            <span>{loading ? "Dodavanje..." : "Dodaj tip održavanja"}</span>
          </Button>
        </div>
      </form>
    </div>
  );
};
