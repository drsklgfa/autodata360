export interface PixCustomer { name: string; email: string; phone?: string | null; cpfCnpj?: string; }
export interface CreatePixInput { amountCents: number; externalReference: string; description: string; customer: PixCustomer; }
export interface PixCharge { externalId: string; status: string; amountCents: number; qrCodeBase64?: string; copyPaste?: string; expiresAt?: Date; externalReference?: string; raw: unknown; }
export interface PaymentGateway {
  createPix(input: CreatePixInput): Promise<PixCharge>;
  getPayment(externalId: string): Promise<PixCharge>;
  refundPayment(externalId: string, amountCents: number, reason: string): Promise<unknown>;
  validateWebhook(headers: Record<string, string | string[] | undefined>): boolean;
}
