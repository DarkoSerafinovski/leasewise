import { EligibleProductsSection } from "@/features/eligible-products/components/EligibleProductSection";

interface PageProps {
  params: Promise<{
    assetId: string;
  }>;
}

export default async function AssetEligibleProductsPage({ params }: PageProps) {
  const { assetId } = await params;

  return (
    <div className="space-y-6">
      <EligibleProductsSection assetId={assetId} />
    </div>
  );
}
