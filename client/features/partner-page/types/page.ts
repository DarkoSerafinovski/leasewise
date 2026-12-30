import type { ProductType } from "@/features/product-details/types/product-details-types";

/** Ono što kupac vidi na strani partnera. */
export interface PartnerPage {
  slug: string;
  /** Kuća prikazuje samo svoje ponude, a salon ponude izabranih kuća. */
  kind: "house" | "salon";
  name: string;
  logoVersion: string | null;
  color: string;
  headline: string | null;
  intro: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  website: string | null;
}

/** Ista strana, onako kako je partner uređuje. */
export interface ManagedPage extends PartnerPage {
  isPublished: boolean;
  offeredProviderIds: string[];
  providers: { id: string; name: string }[];
}

export interface PagePayload {
  color: string;
  headline: string;
  intro: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  offered_provider_ids: string[];
  is_published: boolean;
}

export interface PageTerms {
  price: number;
  vehicleAgeYears: number;
  downPaymentPct: number;
  months: number;
}

interface OfferView {
  id: string;
  providerName: string;
  productType: ProductType;
  annualRatePct: number;
  effectiveRatePct: number;
  isVariable: boolean;
}

export interface AvailableOffer extends OfferView {
  isRental: boolean;
  monthlyPayment: number;
  downPayment: number;
  processingFee: number;
  totalInterest: number;
  totalPaid: number;
}

export interface PageOffers {
  available: AvailableOffer[];
  unavailable: (OfferView & { reason: string })[];
}
