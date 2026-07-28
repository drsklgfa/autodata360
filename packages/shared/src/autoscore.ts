import type { AutoScoreResult, ScoreFactor, VehicleData } from './types';

export const AUTOSCORE_VERSION = '1.0.0';

export function calculateAutoScore(data: VehicleData): AutoScoreResult {
  let score = 100;
  const factors: ScoreFactor[] = [];

  const apply = (condition: boolean | undefined, factor: ScoreFactor) => {
    if (!condition) return;
    score += factor.impact;
    factors.push(factor);
  };

  apply(data.ecu_odometer_tampered, {
    code: 'ODOMETER_TAMPERED',
    label: 'Indício de adulteração de hodômetro',
    impact: -70,
    severity: 'critical',
  });
  apply(data.sinister_level === 'GRANDE_MONTA', {
    code: 'GREAT_DAMAGE',
    label: 'Registro de sinistro de grande monta',
    impact: -60,
    severity: 'critical',
  });
  apply(data.auction_has_structural_damage, {
    code: 'STRUCTURAL_AUCTION_DAMAGE',
    label: 'Dano estrutural associado a leilão',
    impact: -40,
    severity: 'critical',
  });
  apply(data.datajud_preventive_lawsuit, {
    code: 'PREVENTIVE_LAWSUIT',
    label: 'Indicador judicial preventivo permitido',
    impact: -30,
    severity: 'warning',
  });
  apply(data.auction_finance_recovered, {
    code: 'FINANCE_RECOVERED',
    label: 'Histórico de recuperação financeira',
    impact: -15,
    severity: 'warning',
  });
  apply((data.debts_ratio_vs_fipe ?? 0) > 0.2, {
    code: 'HIGH_DEBT_RATIO',
    label: 'Débitos acima de 20% do valor FIPE',
    impact: -25,
    severity: 'warning',
  });

  score = Math.max(0, Math.min(100, score));
  const classification: AutoScoreResult['classification'] =
    score >= 80
      ? 'BAIXO_RISCO'
      : score >= 60
        ? 'ATENCAO'
        : score >= 40
          ? 'RISCO_ELEVADO'
          : 'RISCO_CRITICO';

  return { score, classification, version: AUTOSCORE_VERSION, factors };
}
