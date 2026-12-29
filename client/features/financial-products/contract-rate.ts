interface RateConditions {
  nominal_interest_rate: number | string;
  is_variable?: boolean;
  index_rate_ref?: { current_value: number | string } | null;
}

/**
 * Kamata po kojoj se danas računa rata, ista kao na serveru
 * (`resolveContractAnnualRatePct`): kod promenljive se dodaje indeks.
 */
export function getContractRatePct(conditions: RateConditions): number {
  const index = conditions.is_variable
    ? Number(conditions.index_rate_ref?.current_value ?? 0)
    : 0;
  return Number(conditions.nominal_interest_rate) + index;
}
