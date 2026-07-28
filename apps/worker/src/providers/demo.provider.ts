import type { ProviderContext, ProviderResult, VehicleDataProvider } from './types';

export class DemoProvider implements VehicleDataProvider {
  constructor(public readonly name: string, public readonly estimatedCostCents: number) {}
  async query(context: ProviderContext): Promise<ProviderResult> {
    const seed = [...context.plate].reduce((sum, char) => sum + char.charCodeAt(0), 0);
    const data = this.name === 'registry'
      ? { plate: context.plate, brand: seed % 2 ? 'VOLKSWAGEN' : 'TOYOTA', model: seed % 2 ? 'GOLF GTI' : 'COROLLA XEI', year: 2018 + (seed % 7), fipeValueCents: 10500000 + (seed % 5000000), ownerName: 'CLIENTE DEMONSTRAÇÃO SILVA', ownerCpf: '12345678900', ownerAddress: 'Rua fictícia, 123', ownerCity: 'São Paulo', ownerState: 'SP' }
      : this.name === 'debts'
        ? { debtsTotalCents: (seed % 5) * 85000 }
        : { auction_has_structural_damage: seed % 7 === 0, auction_finance_recovered: seed % 4 === 0, sinister_level: seed % 9 === 0 ? 'GRANDE_MONTA' : 'NONE', ecu_odometer_tampered: seed % 13 === 0 };
    await new Promise((resolve) => setTimeout(resolve, 180));
    return { providerName: this.name, status: 'SUCCESS', confidence: 92, costCents: 0, responseTimeMs: 180, data: data as never };
  }
}
