import { describe, expect, it } from 'vitest';
import {
  calculateAutoScore,
  isPaidGatewayStatus,
  isValidBrazilianPlate,
  maskCpf,
  maskName,
  normalizePlate,
  sanitizePersonalData,
} from './index';

describe('placa', () => {
  it('normaliza e valida formatos brasileiros', () => {
    expect(normalizePlate('abc-1d23')).toBe('ABC1D23');
    expect(isValidBrazilianPlate('ABC1D23')).toBe(true);
    expect(isValidBrazilianPlate('ABC1234')).toBe(true);
    expect(isValidBrazilianPlate('INVALIDA')).toBe(false);
  });
});

describe('AutoScore', () => {
  it('aplica penalidades e limita o mínimo a zero', () => {
    const result = calculateAutoScore({
      ecu_odometer_tampered: true,
      sinister_level: 'GRANDE_MONTA',
    });
    expect(result.score).toBe(0);
    expect(result.classification).toBe('RISCO_CRITICO');
  });

  it('mantém veículo sem alertas em baixo risco', () => {
    expect(calculateAutoScore({}).score).toBe(100);
  });
});

describe('LGPD', () => {
  it('mascara nome, CPF e remove endereço detalhado', () => {
    expect(maskName('CARLOS HENRIQUE SILVA')).toBe('CARLOS ******** SILVA');
    expect(maskCpf('123.456.789-00')).toBe('123.***.***-00');
    const sanitized = sanitizePersonalData({
      ownerName: 'CARLOS HENRIQUE SILVA',
      ownerCpf: '123.456.789-00',
      ownerAddress: 'Rua Exemplo, 123',
      ownerCity: 'Franca',
      ownerState: 'SP',
    });
    expect(sanitized.ownerAddress).toBe('Franca/SP');
  });
});

describe('pagamento', () => {
  it('reconhece somente status pagos', () => {
    expect(isPaidGatewayStatus('RECEIVED')).toBe(true);
    expect(isPaidGatewayStatus('PENDING')).toBe(false);
  });
});
