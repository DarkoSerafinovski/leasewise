import type { Metadata } from "next";
import PartnerPageView from "@/features/partner-page/page/PartnerPageView";

export const metadata: Metadata = {
  title: "Izračunajte svoju ratu",
  description: "Rate, kamate i ukupan iznos za vozilo koje želite.",
};

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  return <PartnerPageView slug={slug} />;
}
