const PAID_STATUSES = new Set(['RECEIVED', 'CONFIRMED', 'PAID', 'APPROVED']);

export function isPaidGatewayStatus(status?: string | null): boolean {
  return Boolean(status && PAID_STATUSES.has(status.toUpperCase()));
}
