import type { ProviderContext, ProviderResult, VehicleDataProvider } from './types';

export class HttpProvider implements VehicleDataProvider {
  constructor(public readonly name: string, private readonly url: string | undefined, private readonly token: string | undefined, public readonly estimatedCostCents: number) {}
  async query(context: ProviderContext): Promise<ProviderResult> {
    const start = Date.now();
    if (!this.url) return { providerName: this.name, status: 'NOT_CONFIGURED', confidence: 0, costCents: 0, responseTimeMs: 0, data: {} };
    const url = new URL(this.url);
    url.searchParams.set('plate', context.plate);
    const response = await fetch(url, { headers: { ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}), 'X-Correlation-Id': context.correlationId }, signal: AbortSignal.timeout(15000) });
    if (response.status === 404) return { providerName: this.name, status: 'NO_DATA', confidence: 0, costCents: this.estimatedCostCents, responseTimeMs: Date.now() - start, data: {} };
    if (!response.ok) throw new Error(`${this.name} respondeu ${response.status}`);
    const payload = await response.json() as { data?: Record<string, unknown>; confidence?: number };
    return { providerName: this.name, status: 'SUCCESS', confidence: payload.confidence ?? 80, costCents: this.estimatedCostCents, responseTimeMs: Date.now() - start, data: (payload.data ?? payload) as never };
  }
}
