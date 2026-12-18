import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";

interface MarketInstrumentsHeaderProps {
  onOpenCreateModal: () => void;
}

export default function MarketInstrumentsHeader({
  onOpenCreateModal,
}: MarketInstrumentsHeaderProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-slate-900">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Katalog Tržišnih Instrumenata
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Upravljajte dostupnim finansijskim instrumentima, klasama imovine i
          istorijskim prinosima.
        </p>
      </div>
      {isAdmin && (
        <Button
          onClick={onOpenCreateModal}
          className="bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-xl px-4 py-2.5 shadow-xs transition-colors"
        >
          + Dodaj Instrument
        </Button>
      )}
    </div>
  );
}
