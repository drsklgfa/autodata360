const OLD_PATTERN = /^[A-Z]{3}[0-9]{4}$/;
const MERCOSUL_PATTERN = /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/;

export function normalizePlate(input: string): string {
  return input.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
}

export function isValidBrazilianPlate(input: string): boolean {
  const plate = normalizePlate(input);
  return OLD_PATTERN.test(plate) || MERCOSUL_PATTERN.test(plate);
}
