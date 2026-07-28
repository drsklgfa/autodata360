export function centsToBrl(cents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100);
}

export function calculateDebtRatio(debtsTotalCents?: number, fipeValueCents?: number): number {
  if (!debtsTotalCents || !fipeValueCents || fipeValueCents <= 0) return 0;
  return Number((debtsTotalCents / fipeValueCents).toFixed(4));
}
