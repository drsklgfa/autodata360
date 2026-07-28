import type { CreatePixInput, PaymentGateway, PixCharge } from './gateway';
import { randomUUID } from 'node:crypto';

export class MockGateway implements PaymentGateway {
  async createPix(input: CreatePixInput): Promise<PixCharge> {
    return { externalId: `mock_${randomUUID()}`, status: 'PENDING', amountCents: input.amountCents, copyPaste: `00020126AUTODATA360-${input.externalReference}`, expiresAt: new Date(Date.now() + 30 * 60000), raw: { demo: true } };
  }
  async getPayment(externalId: string): Promise<PixCharge> {
    return { externalId, status: externalId.includes('paid') ? 'RECEIVED' : 'PENDING', amountCents: 0, raw: { demo: true } };
  }
  async refundPayment(externalId: string, amountCents: number, reason: string) { return { externalId, amountCents, reason, status: 'REFUNDED', demo: true }; }
  validateWebhook(headers: Record<string, string | string[] | undefined>) { return headers['x-mock-webhook-token'] === 'autodata-demo'; }
}
