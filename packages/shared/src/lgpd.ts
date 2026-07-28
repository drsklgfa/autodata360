import type { VehicleData } from './types';

export function maskName(name?: string | null): string | undefined {
  if (!name) return undefined;
  const parts = name.trim().replace(/\s+/g, ' ').split(' ');
  if (parts.length <= 1) return `${parts[0]?.slice(0, 2) ?? ''}***`;
  if (parts.length === 2) return `${parts[0]} ${parts[1]}`;
  return `${parts[0]} ${'*'.repeat(Math.max(7, parts.slice(1, -1).join(' ').length))} ${parts.at(-1)}`;
}

export function maskCpf(cpf?: string | null): string | undefined {
  if (!cpf) return undefined;
  const digits = cpf.replace(/\D/g, '').padStart(11, '0').slice(-11);
  return `${digits.slice(0, 3)}.***.***-${digits.slice(9)}`;
}

export function sanitizePersonalData(data: VehicleData): VehicleData {
  const sanitized: VehicleData = { ...data };
  sanitized.ownerName = maskName(typeof data.ownerName === 'string' ? data.ownerName : undefined);
  sanitized.ownerCpf = maskCpf(typeof data.ownerCpf === 'string' ? data.ownerCpf : undefined);
  delete sanitized.ownerAddress;
  if (data.ownerCity || data.ownerState) {
    sanitized.ownerAddress = [data.ownerCity, data.ownerState].filter(Boolean).join('/');
  }
  return sanitized;
}
