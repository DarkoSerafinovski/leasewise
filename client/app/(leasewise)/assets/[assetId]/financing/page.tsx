import { EligibleProductsSection } from "@/features/eligible-products/components/EligibleProductSection";

interface PageProps {
  params: Promise<{
    assetId: string;
  }>;
}

export default async function AssetEligibleProductsPage({ params }: PageProps) {
  const { assetId } = await params;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <EligibleProductsSection assetId={assetId} />
    </div>
  );
}
