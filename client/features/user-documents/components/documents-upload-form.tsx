"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, Check, FileUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { DocumentType } from "../../profile/types/document";
import { UserDocument, DocumentStatus } from "../constants/documents.config";

interface DocumentUploadFormProps {
  documentTypes: DocumentType[];
  userDocuments: UserDocument[];
  onUpload: (typeId: number, file: File) => Promise<void>;
}

export function DocumentUploadForm({
  documentTypes,
  userDocuments,
  onUpload,
}: DocumentUploadFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const lockedTypeIds = new Set(
    userDocuments
      .filter(
        (doc) =>
          doc.status === DocumentStatus.VERIFIED ||
          doc.status === DocumentStatus.PENDING,
      )
      .map((doc) => doc.doc_type_id),
  );

  const availableTypes = documentTypes.filter(
    (type) => !lockedTypeIds.has(type.id),
  );

  const [selectedTypeId, setSelectedTypeId] = useState<number>(() => {
    return availableTypes.length > 0
      ? availableTypes[0].id
      : documentTypes[0]?.id || 1;
  });

  const effectiveSelectedTypeId =
    lockedTypeIds.has(selectedTypeId) && availableTypes.length > 0
      ? availableTypes[0].id
      : selectedTypeId;

  const selectOptions = documentTypes.map((type) => {
    const isLocked = lockedTypeIds.has(type.id);
    return {
      value: String(type.id),
      label: `${type.name} ${type.is_mandatory ? "(Obavezno)" : ""} ${
        isLocked ? "[Već poslato / Odobreno]" : ""
      }`,
      disabled: isLocked,
    };
  });

  const handleTriggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setIsUploading(true);
    await onUpload(effectiveSelectedTypeId, selectedFile);
    setIsUploading(false);
    setSelectedFile(null);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm text-slate-900"
    >
      <h3 className="text-xs uppercase tracking-wider font-bold text-cyan-700 flex items-center gap-2">
        <UploadCloud className="h-4 w-4 text-cyan-600 shrink-0" /> Otpremi novi
        dokument
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
        <Select
          label="1. Izaberite tip dokumenta"
          value={String(effectiveSelectedTypeId)}
          onChange={(e) => setSelectedTypeId(Number(e.target.value))}
          options={selectOptions}
        />

        <div className="space-y-1.5 text-left w-full">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept=".pdf,.png,.jpg,.jpeg"
          />

          <div
            onClick={handleTriggerUpload}
            className="relative cursor-pointer"
          >
            <Input
              label="2. Izaberite fajl"
              icon={FileUp}
              readOnly
              placeholder="Nije izabran nijedan fajl..."
              value={selectedFile ? selectedFile.name : ""}
              className="cursor-pointer font-semibold pr-24! truncate"
            />
            <div className="absolute right-2.5 bottom-2 z-10 pointer-events-none">
              <span className="text-[11px] bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg text-slate-700 font-semibold">
                Pretraži
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button
          type="submit"
          variant="primary"
          disabled={!selectedFile || isUploading}
          className="text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-700 shadow-xs cursor-pointer"
        >
          {isUploading ? (
            "Otpremanje..."
          ) : (
            <>
              <Check className="h-3.5 w-3.5" /> Potvrdi i otpremi
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
