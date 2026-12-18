export interface DocumentItem {
  id: string;
  name: string;
  size: string;
}

export const mockIndividualData = {
  jmbg: "1507995123456",
  employment_status: "employed",
  is_permanently_employed: true,
  monthly_net_income: 1500,
  external_monthly_debt: 250,
};

export const mockBusinessData = {
  pib: "102345678",
  registration_number: "20456789",
  annual_revenue: 540000,
  ebitda: 85500,
  external_monthly_debt: 2400,
  is_tax_payer: true,
};

export const getMockDocuments = (isBusiness: boolean): DocumentItem[] => [
  {
    id: "1",
    name: isBusiness ? "OP_Obrazac.pdf" : "Potvrda_o_Zaposlenju.pdf",
    size: "1.2 MB",
  },
  {
    id: "2",
    name: isBusiness
      ? "Bilans_Stanja_2025.pdf"
      : "Promet_Po_Racunu_6meseci.pdf",
    size: "2.4 MB",
  },
];
