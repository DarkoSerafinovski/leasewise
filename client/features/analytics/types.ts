import type { CarBody } from "@/components/public/Car";
import type { ProductType } from "@/features/product-details/types/product-details-types";

export type PeriodDays = "30" | "91" | "364";

export interface Step {
  key: string;
  now: number;
  /** `null` kada se u prethodnom periodu to još nije brojalo. */
  before: number | null;
}

export interface TimelineBar {
  from: string;
  to: string;
  count: number;
}

/** Medijane; `null` dok nema dovoljno kupaca. */
export type Demand = {
  price: number;
  downPaymentPct: number;
  months: number;
} | null;

export interface OfferTotals {
  views: number;
  simulations: number;
  inquiries: number;
  won: number;
}

export interface PartnerAnalytics {
  /** Prvi dan od kog se posete broje. */
  visitsSince: string | null;
  page: { isPublished: boolean; steps: Step[]; timeline: TimelineBar[] };
  /** `null` kod salona. */
  house: {
    steps: Step[];
    offers: (OfferTotals & {
      id: string;
      productType: `${ProductType}`;
      isActive: boolean;
      ratePct: number | null;
    })[];
    waitingInquiries: number;
    demand: Demand;
  } | null;
}

export interface AdminAnalytics {
  visitsSince: string | null;
  steps: Step[];
  selfFunding: number;
  timeline: TimelineBar[];
  vehicles: {
    id: string;
    name: string;
    bodyType: CarBody;
    simulations: number;
  }[];
  demand: Demand;
  partners: {
    id: string;
    name: string;
    kind: "house" | "salon";
    /** `null` kada nema objavljenu stranu. */
    pageViews: number | null;
    /** `null` kod salona. */
    offers: OfferTotals | null;
  }[];
}
