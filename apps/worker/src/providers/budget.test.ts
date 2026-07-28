import { describe, expect, it } from 'vitest';
import { selectProvidersWithinBudget } from './budget';
import type { VehicleDataProvider } from './types';
const provider = (name: string, cost: number) => ({ name, estimatedCostCents: cost, query: async () => { throw new Error('unused'); } }) as VehicleDataProvider;
describe('orçamento de provedores', () => {
  it('bloqueia chamadas que romperiam a margem', () => {
    const selected = selectProvidersWithinBudget([provider('a', 100), provider('b', 200), provider('c', 100)], 300);
    expect(selected.map((x) => x.allowed)).toEqual([true, true, false]);
  });
});
