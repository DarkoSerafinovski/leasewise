// Rečnik prevoda za sve nazive sekcija i parametara
export const translationMap: Record<string, string> = {
  // Sekcije
  financed_scenario: "Finansirani scenario",
  self_funding_scenario: "Samoodrživi scenario",
  cash_purchase_comparison: "Poređenje kupovine za keš",
  comparison_summary: "Rezime poređenja",
  amortization_details: "Detalji amortizacije i kredita",

  // Osnovni podaci o imovini i kreditu
  assetPrice: "Cena imovine",
  totalDownPayment: "Ukupno učešće",
  totalInstallmentsPaid: "Ukupno plaćene rate",
  totalInterest: "Ukupna kamata",
  totalPaidToBank: "Ukupno plaćeno banci",
  totalOutOfPocket: "Ukupno iz svog džepa",
  monthlyPayment: "Mesečna rata",

  // Portfelj i investicije
  initialPortfolioValue: "Početna vrednost portfelja",
  finalPortfolioValue: "Konačna vrednost portfelja",
  portfolioProfit: "Profit od investicija",
  totalFromInvestments: "Ukupno iz investicija",
  netBenefit: "Neto korist",

  // Samoodrživost (Self-Funding)
  selfFunding: "Detalji samoodrživosti",
  bufferMonths: "Meseci rezerve",
  bufferValue: "Vrednost rezerve",
  isFullySelfSustained: "Potpuno samoodrživo",
  depletedMonth: "Mesec pražnjenja rezerve",

  // Poruka i zaključak
  message: "Poruka simulacije",
};

export const formatKeyLabel = (key: string): string => {
  if (translationMap[key]) {
    return translationMap[key];
  }
  const result = key.replace(/([A-Z])/g, " $1").replace(/[_]/g, " ");
  return result.charAt(0).toUpperCase() + result.slice(1);
};
export const formatValue = (key: string, value: unknown): string => {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "boolean") return value ? "Da" : "Ne";

  // 1. Prvo konvertujemo u broj (rešava problem gde je tip 'string')
  const num = typeof value === "number" ? value : parseFloat(String(value));

  // 2. Ako vrednost zapravo NIJE broj (npr. običan tekst "Kupovina za keš..."), vrati tekst
  if (isNaN(num)) return String(value);

  const cleanKey = key.trim();

  // Spisak polja koja su valuta (€)
  const currencyFields = new Set([
    "assetPrice",
    "totalDownPayment",
    "totalInstallmentsPaid",
    "totalInterest",
    "totalPaidToBank",
    "totalOutOfPocket",
    "monthlyPayment",
    "initialPortfolioValue",
    "finalPortfolioValue",
    "portfolioProfit",
    "totalFromInvestments",
    "netBenefit",
    "netFinancialAdvantage",
    "bufferValue",
    "asset_future_value",
    "bank_earnings",
    "total_user_cost",
    "investment_earnings",
    "final_portfolio_value",
    "total_net_worth",
    "total_user_cash_outlay",
    "initial_invested_in_portfolio",
    "initial_cash_buffer",
    "final_cash_buffer_value",
    "total_withdrawn_from_portfolio",
    "initial_cash_outlay",
    "accumulated_side_savings",
  ]);

  // Spisak polja sa procentima (%)
  const percentageFields = new Set([
    "annual_rate",
    "interestRate",
    "downPaymentPercent",
    "rate",
  ]);

  // Spisak polja sa mesecima
  const monthFields = new Set([
    "loanTermMonths",
    "bufferMonthsUsed",
    "bufferMonths",
    "depletedMonth",
    "months",
  ]);

  // Formatiranje broja sa 2 decimale na srpskom (10.551,09)
  const formattedNumber = num.toLocaleString("sr-RS", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  if (currencyFields.has(cleanKey)) {
    return `${formattedNumber} €`;
  }

  if (percentageFields.has(cleanKey)) {
    return `${formattedNumber}%`;
  }

  if (monthFields.has(cleanKey)) {
    return `${Math.round(num)} meseci`;
  }

  // Generičko formatiranje za sve ostale brojeve
  return num.toLocaleString("sr-RS", {
    maximumFractionDigits: 2,
  });
};
