import type { Inquiry, InquiryStatus } from "./types/inquiry";

export const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: "Nov",
  contacted: "Kontaktiran",
  offer_sent: "Ponuda poslata",
  won: "Zaključen",
  rejected: "Odbijen",
};

export const INQUIRY_STATUSES = Object.keys(STATUS_LABELS) as InquiryStatus[];

/** Isto stanje, rečeno kupcu. */
export const CUSTOMER_STATUS: Record<InquiryStatus, string> = {
  new: "Čeka odgovor kuće",
  contacted: "Kuća vas je kontaktirala",
  offer_sent: "Ponuda je poslata",
  won: "Zaključen",
  rejected: "Kuća nije prihvatila upit",
};

/** Dok je otvoren, isti upit ne može ponovo da se pošalje. */
export const isOpenInquiry = ({ status, withdrawnAt }: Inquiry) =>
  !withdrawnAt && status !== "won" && status !== "rejected";
