import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";

interface CorrelationsHeaderProps {
  onAddClick: () => void;
}

export function CorrelationsHeader({ onAddClick }: CorrelationsHeaderProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Tržišne Korelacije
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Upravljanje međusobnim koeficijentima korelacije između instrumenata.
        </p>
      </div>
      {isAdmin && <Button onClick={onAddClick}>+ Dodaj Korelaciju</Button>}
    </div>
  );
}
