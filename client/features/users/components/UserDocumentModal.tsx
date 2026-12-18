import { FolderOpen } from "lucide-react";
import { UserDocument } from "../types/Users";
import { DocumentCard } from "./DocumentCard";

interface UserDocumentsTabProps {
  documents: UserDocument[];
  onVerify: (
    id: string,
    status: "verified" | "rejected",
    reason?: string,
  ) => Promise<boolean>;
}

export function UserDocumentsModal({
  documents,
  onVerify,
}: UserDocumentsTabProps) {
  console.log(documents);
  if (!documents || documents.length === 0) {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-12 text-center">
        <FolderOpen className="w-10 h-10 text-slate-400 mx-auto mb-3" />
        <p className="text-slate-600 font-medium text-sm">
          Korisnik nema priloženih dokumenata.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-slate-900">
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-4 flex items-center gap-2">
          <FolderOpen className="w-4 h-4 text-indigo-600" />
          Priloženi dokumenti korisnika ({documents.length})
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {documents.map((doc) => (
            <DocumentCard key={doc.id} document={doc} onVerify={onVerify} />
          ))}
        </div>
      </div>
    </div>
  );
}
