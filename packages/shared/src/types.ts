export type ProductCode = 'ESSENCIAL' | 'COMPLETO';

export interface VehiclePreview {
  plate: string;
  valid: boolean;
  brand?: string;
  model?: string;
  year?: number;
  city?: string;
  state?: string;
  source: string;
  isDemo: boolean;
  message: string;
}

export interface VehicleData {
  plate?: string;
  brand?: string;
  model?: string;
  year?: number;
  fipeValueCents?: number;
  debtsTotalCents?: number;
  debts_ratio_vs_fipe?: number;
  ecu_odometer_tampered?: boolean;
  sinister_level?: 'NONE' | 'PEQUENA_MONTA' | 'MEDIA_MONTA' | 'GRANDE_MONTA';
  auction_has_structural_damage?: boolean;
  auction_finance_recovered?: boolean;
  datajud_preventive_lawsuit?: boolean;
  ownerName?: string;
  ownerCpf?: string;
  ownerAddress?: string;
  ownerCity?: string;
  ownerState?: string;
  [key: string]: unknown;
}

export interface ScoreFactor {
  code: string;
  label: string;
  impact: number;
  severity: 'info' | 'warning' | 'critical';
}

export interface AutoScoreResult {
  score: number;
  classification: 'BAIXO_RISCO' | 'ATENCAO' | 'RISCO_ELEVADO' | 'RISCO_CRITICO';
  version: string;
  factors: ScoreFactor[];
}
