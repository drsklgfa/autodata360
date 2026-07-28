import { Injectable } from '@nestjs/common';
import type { CreatePixInput, PaymentGateway, PixCharge } from './gateway';

@Injectable()
export class AsaasGateway implements PaymentGateway {
  private base = process.env.ASAAS_API_URL ?? 'https://api.asaas.com/v3';
  private headers() { return { 'Content-Type': 'application/json', access_token: process.env.ASAAS_API_KEY ?? '', 'User-Agent': 'AutoData360/1.0' }; }

  async createPix(input: CreatePixInput): Promise<PixCharge> {
    if (!process.env.ASAAS_API_KEY) throw new Error('ASAAS_API_KEY não configurada.');
    const searchUrl = new URL(`${this.base}/customers`);
    searchUrl.searchParams.set('email', input.customer.email);
    const searchResponse = await fetch(searchUrl, { headers: this.headers(), signal: AbortSignal.timeout(12000) });
    if (!searchResponse.ok) throw new Error(`Falha ao pesquisar cliente Asaas: ${searchResponse.status}`);
    const search = await searchResponse.json() as { data?: Array<{ id: string }> };
    let customerId = search.data?.[0]?.id;
    if (!customerId) {
      const customerResponse = await fetch(`${this.base}/customers`, { method: 'POST', headers: this.headers(), body: JSON.stringify({ name: input.customer.name, email: input.customer.email, mobilePhone: input.customer.phone, cpfCnpj: input.customer.cpfCnpj, externalReference: `customer:${input.customer.email}` }), signal: AbortSignal.timeout(12000) });
      if (!customerResponse.ok) throw new Error(`Falha ao criar cliente Asaas: ${customerResponse.status}`);
      customerId = ((await customerResponse.json()) as { id: string }).id;
    }
    const dueDate = new Date(Date.now() + Number(process.env.PIX_EXPIRATION_MINUTES ?? 30) * 60000).toISOString().slice(0, 10);
    const chargeResponse = await fetch(`${this.base}/payments`, { method: 'POST', headers: this.headers(), body: JSON.stringify({ customer: customerId, billingType: 'PIX', value: input.amountCents / 100, dueDate, description: input.description, externalReference: input.externalReference }), signal: AbortSignal.timeout(12000) });
    if (!chargeResponse.ok) throw new Error(`Falha ao criar cobrança Asaas: ${chargeResponse.status}`);
    const charge = await chargeResponse.json() as { id: string; status: string; value: number; dueDate?: string; externalReference?: string };
    const qrResponse = await fetch(`${this.base}/payments/${charge.id}/pixQrCode`, { headers: this.headers(), signal: AbortSignal.timeout(12000) });
    if (!qrResponse.ok) throw new Error(`Falha ao obter QR PIX Asaas: ${qrResponse.status}`);
    const qr = await qrResponse.json() as { encodedImage?: string; payload?: string; expirationDate?: string };
    return { externalId: charge.id, status: charge.status, amountCents: Math.round(charge.value * 100), qrCodeBase64: qr.encodedImage, copyPaste: qr.payload, expiresAt: qr.expirationDate ? new Date(qr.expirationDate) : undefined, externalReference: charge.externalReference, raw: { charge, qr } };
  }

  async getPayment(externalId: string): Promise<PixCharge> {
    const response = await fetch(`${this.base}/payments/${externalId}`, { headers: this.headers(), signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error(`Falha ao confirmar cobrança Asaas: ${response.status}`);
    const payment = await response.json() as { id: string; status: string; value: number; dueDate?: string; externalReference?: string };
    return { externalId: payment.id, status: payment.status, amountCents: Math.round(payment.value * 100), externalReference: payment.externalReference, raw: payment };
  }


  async refundPayment(externalId: string, amountCents: number, reason: string): Promise<unknown> {
    const response = await fetch(`${this.base}/payments/${externalId}/refund`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({ value: amountCents / 100, description: reason }),
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new Error(`Falha ao estornar cobrança Asaas: ${response.status} ${detail.slice(0, 200)}`);
    }
    return response.json();
  }

  validateWebhook(headers: Record<string, string | string[] | undefined>): boolean {
    const token = headers['asaas-access-token'];
    return typeof token === 'string' && Boolean(process.env.ASAAS_WEBHOOK_TOKEN) && token === process.env.ASAAS_WEBHOOK_TOKEN;
  }
}
