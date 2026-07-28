import type { VehicleData } from '@autodata/shared';
export interface ProviderContext { plate: string; correlationId: string; }
export interface ProviderResult { providerName: string; status: 'SUCCESS' | 'NO_DATA' | 'NOT_CONFIGURED'; confidence: number; costCents: number; responseTimeMs: number; data: VehicleData; }
export interface VehicleDataProvider { name: string; estimatedCostCents: number; query(context: ProviderContext): Promise<ProviderResult>; }
