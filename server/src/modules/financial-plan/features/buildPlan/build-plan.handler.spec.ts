import type { FinancingComparison } from 'src/common/finance/financing-comparison';
import { findBetterWay } from './build-plan.handler';

const way = (name: string, totalAtEnd: number, isChosen = false) => ({
  way: name,
  monthlyPayment: name === 'operating_lease' ? 300 : 500,
  totalAtEnd,
  isChosen,
  vehicleReturned: name === 'operating_lease',
});

const comparison = {
  ways: [
    way('cash', 30_000),
    way('operating_lease', 29_000),
    way('loan', 28_000, true),
    way('financial_lease', 27_000),
  ],
} as unknown as FinancingComparison;

describe('findBetterWay', () => {
  it('keš se predlaže samo onome ko ima celu cenu', () => {
    expect(findBetterWay(comparison, 20_000, 20_000, 600)).toEqual({
      label: 'kupovina za keš',
      difference: 2_000,
      vehicleReturned: false,
    });
    for (const savings of [19_999, null]) {
      expect(findBetterWay(comparison, 20_000, savings, 600)).toEqual({
        label: 'operativni lizing',
        difference: 1_000,
        vehicleReturned: true,
      });
    }
  });

  it('ne predlaže ratu koju korisnik ne može da plati', () => {
    expect(findBetterWay(comparison, 20_000, 5_000, 299)).toBeNull();
    expect(findBetterWay(comparison, 20_000, 5_000, 300)?.label).toBe(
      'operativni lizing',
    );
  });

  it('nema boljeg, ili nema poređenja', () => {
    const chosenBest = {
      ways: [way('cash', 30_000), way('loan', 28_000, true)],
    } as unknown as FinancingComparison;
    expect(findBetterWay(chosenBest, 20_000, 5_000, null)).toBeNull();
    expect(findBetterWay(null, 20_000, 5_000, null)).toBeNull();
  });
});
