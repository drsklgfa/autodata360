import { DemoProvider } from './demo.provider';
import { HttpProvider } from './http.provider';
import type { VehicleDataProvider } from './types';

const config: Record<string, { url?: string; token?: string; cost: number }> = {
  registry: { url: process.env.REGISTRY_PROVIDER_URL, token: process.env.REGISTRY_PROVIDER_TOKEN, cost: Number(process.env.REGISTRY_PROVIDER_COST_CENTS ?? 90) },
  debts: { url: process.env.DEBTS_PROVIDER_URL, token: process.env.DEBTS_PROVIDER_TOKEN, cost: Number(process.env.DEBTS_PROVIDER_COST_CENTS ?? 80) },
  auction: { url: process.env.AUCTION_PROVIDER_URL, token: process.env.AUCTION_PROVIDER_TOKEN, cost: Number(process.env.AUCTION_PROVIDER_COST_CENTS ?? 120) },
};

export function createProviders(names: string[]): VehicleDataProvider[] {
  const demo = (process.env.DEMO_DATA_MODE ?? 'true') === 'true';
  return names.map((name) => demo ? new DemoProvider(name, 0) : new HttpProvider(name, config[name]?.url, config[name]?.token, config[name]?.cost ?? 0));
}
