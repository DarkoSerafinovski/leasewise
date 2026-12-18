import React, { useState, useEffect } from "react";
import { X, User, FileText, PieChart, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { UserGeneralTab } from "./UserGeneralTab";
import { useUsers } from "../hooks/useUsers";
import { UserDetail } from "../types/Users";
import { usePendingDocuments } from "../../admin/hooks/usePendingDocuments";
import { UserDocumentsModal } from "./UserDocumentModal";
import { UserInvestmentTab } from "./UserInvestmentTab";

type ActiveTab = "general" | "documents" | "investment";

interface UserDetailsModalProps {
  userId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export function UserDetailsModal({
  userId,
  isOpen,
  onClose,
}: UserDetailsModalProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("general");
  const [userData, setUserData] = useState<UserDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { getUserById, toggleUserStatus } = useUsers();

  const { verifyDocument } = usePendingDocuments();

  useEffect(() => {
    if (!isOpen || !userId) return;

    const fetchUserDetails = async () => {
      setIsLoading(true);
      try {
        const data = await getUserById(userId);
        setUserData(data);
      } catch (error) {
        console.error("Greška pri učitavanju korisnika:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserDetails();
  }, [isOpen, userId]);

  const handleToggleStatus = async (userId: string) => {
    try {
      await toggleUserStatus(userId);

      setUserData((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          isActive: !prev.isActive,
        };
      });
    } catch (error) {
      console.error("Greška prilikom promene statusa korisnika:", error);
    }
  };

  const handleVerifyStatus = async (
    documentId: string,
    status: "verified" | "rejected",
    reason?: string,
  ): Promise<boolean> => {
    try {
      const success = await verifyDocument(documentId, status, reason);

      if (success) {
        setUserData((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            documents: prev.documents.map((doc) =>
              doc.id === documentId
                ? { ...doc, status, rejection_reason: reason || null }
                : doc,
            ),
          };
        });
        return true;
      }
      return false;
    } catch (error) {
      console.error("Greška prilikom verifikacije dokumenta:", error);
      return false;
    }
  };

  if (!isOpen || !userId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-4xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-slate-900">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Detalji korisnika{" "}
              {userData?.individualProfile
                ? `(${userData.individualProfile.first_name} ${userData.individualProfile.last_name})`
                : userData?.businessProfile
                  ? `(${userData.businessProfile.company_name})`
                  : ""}
            </h2>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              setUserData(null);
              onClose();
            }}
            className="text-slate-500 hover:text-slate-900 p-2 rounded-xl hover:bg-slate-200/60"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2 px-3 pt-2 border-b border-slate-200 bg-slate-50/60">
          <button
            onClick={() => setActiveTab("general")}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "general"
                ? "border-cyan-600 text-cyan-700 bg-cyan-50/70"
                : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            } rounded-t-xl`}
          >
            <User className="w-3.5 h-3.5" />
            Profil i podaci
          </button>

          <button
            onClick={() => setActiveTab("documents")}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "documents"
                ? "border-cyan-600 text-cyan-700 bg-cyan-50/70"
                : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            } rounded-t-xl`}
          >
            <FileText className="w-3.5 h-3.5" />
            Dokumenti ({userData?.documents?.length || 0})
          </button>

          <button
            onClick={() => setActiveTab("investment")}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === "investment"
                ? "border-cyan-600 text-cyan-700 bg-cyan-50/70"
                : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            } rounded-t-xl`}
          >
            <PieChart className="w-3.5 h-3.5" />
            Investicioni profil
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar bg-white">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-500">
              <Loader2 className="w-8 h-8 animate-spin text-cyan-600" />
              <p className="text-xs font-medium">
                Učitavanje podataka o korisniku...
              </p>
            </div>
          ) : (
            <>
              {activeTab === "general" && (
                <UserGeneralTab
                  user={userData}
                  toggleUserStatus={handleToggleStatus}
                />
              )}

              {activeTab === "documents" && (
                <UserDocumentsModal
                  documents={userData?.documents || []}
                  onVerify={handleVerifyStatus}
                />
              )}

              {activeTab === "investment" && (
                <UserInvestmentTab user={userData} />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
