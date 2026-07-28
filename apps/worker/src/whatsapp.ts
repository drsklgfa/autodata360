export async function notifyWhatsApp(phone: string | null, reportId: string) {
  if (process.env.WHATSAPP_ENABLED !== 'true' || !phone) return;
  if (!process.env.EVOLUTION_API_URL || !process.env.EVOLUTION_API_KEY || !process.env.EVOLUTION_INSTANCE) return;
  const number = phone.replace(/\D/g, '');
  await fetch(`${process.env.EVOLUTION_API_URL}/message/sendText/${process.env.EVOLUTION_INSTANCE}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: process.env.EVOLUTION_API_KEY },
    body: JSON.stringify({ number, text: `Seu relatório AutoData 360° ${reportId} está pronto. Acesse sua área segura para visualizar e baixar o PDF.` }),
    signal: AbortSignal.timeout(10000),
  });
}
