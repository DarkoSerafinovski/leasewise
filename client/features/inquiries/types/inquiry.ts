export type InquiryStatus =
  "new" | "contacted" | "offer_sent" | "won" | "rejected";

export interface InquirySection {
  key: "contact" | "offer" | "finances" | "message";
  title: string;
  rows: { key: string; label: string; value: string }[];
}

export interface InquiryTerms {
  assetId: string;
  productId: string;
  downPaymentPct: number;
  tenureMonths: number;
}

/** Šta bi kuća dobila; isti oblik kao `inquiry-content.ts` na serveru. */
export interface InquiryPreview {
  sections: InquirySection[];
  /** Šalje se samo kada kupac to izabere; `null` bez unetog prihoda. */
  finances: InquirySection | null;
  consentText: string;
  /** Vraća se uz slanje, da server odbije podatke koje kupac nije video. */
  fingerprint: string;
}

export interface InquiryDto extends InquiryTerms {
  fingerprint: string;
  consent: true;
  includeFinances: boolean;
  phone: string;
  message: string;
}

export interface Inquiry {
  id: string;
  /** `null` kada ponuda ili vozilo više ne postoje. */
  productId: string | null;
  assetId: string | null;
  providerName: string;
  productType: string;
  vehicleName: string;
  /** `null` posle povlačenja. */
  sharedData: InquirySection[] | null;
  consentText: string;
  status: InquiryStatus;
  createdAt: string;
  withdrawnAt: string | null;
}
