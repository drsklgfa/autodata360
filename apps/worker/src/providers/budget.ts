import type { VehicleDataProvider } from './types';
export function selectProvidersWithinBudget(providers: VehicleDataProvider[], maxCostCents: number) {
  let committed = 0;
  return providers.map((provider) => {
    if (committed + provider.estimatedCostCents > maxCostCents) return { provider, allowed: false as const };
    committed += provider.estimatedCostCents;
    return { provider, allowed: true as const };
  });
}
