'use client';
import { useEffect, useState } from 'react';
import { Check, ChevronRight, Copy, Loader2, LockKeyhole, Search, ShieldCheck, Sparkles, X } from 'lucide-react';
import type { VehiclePreview } from '@autodata/shared';
import { api } from '../lib/api';
import { brl } from '../lib/utils';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';

type Product = { code: 'ESSENCIAL' | 'COMPLETO'; name: string; description: string; priceCents: number; features: string[] };
type CheckoutResponse = { orderId: string; accessToken: string; amountCents: number; payment: { qrCodeBase64?: string; pixCopyPaste?: string; expiresAt?: string } };

export function SearchFlow() {
  const [plate, setPlate] = useState('');
  const [preview, setPreview] = useState<VehiclePreview | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [checkout, setCheckout] = useState<CheckoutResponse | null>(null);
  const [error, setError] = useState('');
  const [customer, setCustomer] = useState({ name: '', email: '', phone: '', cpfCnpj: '' });

  useEffect(() => { api<Product[]>('/catalog/products').then(setProducts).catch((e) => setError(e.message)); }, []);

  async function search() {
    setError(''); setLoading(true); setPreview(null);
    try { setPreview(await api<VehiclePreview>(`/vehicles/preview/${plate}`)); }
    catch (e) { setError(e instanceof Error ? e.message : 'Placa inválida.'); }
    finally { setLoading(false); }
  }

  async function createOrder() {
    if (!selected) return;
    setLoading(true); setError('');
    try {
      const result = await api<CheckoutResponse>('/orders/guest', { method: 'POST', body: JSON.stringify({ plate, productCode: selected.code, customer: { ...customer, cpfCnpj: customer.cpfCnpj || undefined }, idempotencyKey: crypto.randomUUID(), acceptTerms: true }) });
      localStorage.setItem(`autodata:order:${result.orderId}`, result.accessToken);
      setCheckout(result);
    } catch (e) { setError(e instanceof Error ? e.message : 'Falha no checkout.'); }
    finally { setLoading(false); }
  }

  return <div id="consulta" className="mx-auto w-full max-w-6xl px-5 pb-24">
    <Card className="relative overflow-hidden p-5 shadow-2xl md:p-8">
      <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-sky-400/10 blur-3xl" />
      <div className="relative grid gap-4 md:grid-cols-[1fr_auto]">
        <div><label className="mb-2 block text-sm font-semibold text-slate-300">Digite a placa do veículo</label><Input className="plate-input h-16 text-center text-2xl font-black md:text-left" maxLength={8} placeholder="ABC1D23" value={plate} onChange={(e) => setPlate(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''))} onKeyDown={(e) => e.key === 'Enter' && search()} /></div>
        <Button size="lg" className="self-end md:min-w-52" onClick={search} disabled={loading || plate.length < 7}>{loading ? <Loader2 className="animate-spin"/> : <Search/>}<span className="ml-2">Consultar placa</span></Button>
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-400"><span className="flex items-center gap-1"><LockKeyhole size={14}/> Pagamento protegido</span><span className="flex items-center gap-1"><ShieldCheck size={14}/> Dados minimizados</span><span className="flex items-center gap-1"><Sparkles size={14}/> Resultado em poucos minutos</span></div>
      {error && <div className="mt-5 rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-200">{error}</div>}
    </Card>

    {preview && <div className="mt-8 space-y-6">
      <Card className="p-6"><div className="flex flex-col justify-between gap-5 md:flex-row md:items-center"><div><div className="mb-2 flex items-center gap-2 text-sm text-emerald-300"><Check size={17}/> Placa validada</div><h2 className="text-2xl font-black">{preview.brand || 'Veículo'} {preview.model || preview.plate}</h2><p className="mt-2 text-slate-400">{preview.year || 'Ano a confirmar'} • {[preview.city, preview.state].filter(Boolean).join('/') || 'Localidade a confirmar'}</p>{preview.isDemo && <p className="mt-3 rounded-lg bg-amber-400/10 px-3 py-2 text-xs text-amber-200">Preview fictício do modo demonstração.</p>}</div><div className="rounded-2xl border border-white/10 bg-black/20 px-6 py-4 text-center"><div className="text-xs uppercase tracking-[.2em] text-slate-500">Placa</div><div className="mt-1 text-3xl font-black tracking-widest">{preview.plate}</div></div></div></Card>
      <div><h3 className="mb-2 text-2xl font-black">Escolha o nível da análise</h3><p className="mb-5 text-slate-400">As consultas pagas só começam após a confirmação do PIX.</p><div className="grid gap-5 md:grid-cols-2">{products.map((product) => <Card key={product.code} className={`cursor-pointer p-6 transition hover:-translate-y-1 hover:border-sky-400/40 ${selected?.code === product.code ? 'border-sky-400 ring-2 ring-sky-400/20' : ''}`} onClick={() => setSelected(product)}><div className="flex items-start justify-between"><div><span className="text-xs font-bold uppercase tracking-[.18em] text-sky-300">{product.code}</span><h4 className="mt-2 text-xl font-black">{product.name}</h4></div>{product.code === 'COMPLETO' && <span className="rounded-full bg-sky-400 px-3 py-1 text-xs font-black text-slate-950">MAIS ESCOLHIDO</span>}</div><p className="mt-3 min-h-12 text-sm text-slate-400">{product.description}</p><div className="my-5 text-4xl font-black">{brl(product.priceCents)}</div><div className="space-y-2">{product.features.map((feature) => <div key={feature} className="flex items-center gap-2 text-sm text-slate-300"><Check size={16} className="text-emerald-400"/>{feature}</div>)}</div><Button variant={selected?.code === product.code ? 'primary' : 'secondary'} className="mt-6 w-full">Selecionar <ChevronRight className="ml-1" size={18}/></Button></Card>)}</div></div>
      {selected && <Card className="p-6"><h3 className="text-xl font-black">Dados para entrega do laudo</h3><p className="mt-1 text-sm text-slate-400">Usaremos esses dados somente para processar e entregar a consulta.</p><div className="mt-5 grid gap-4 md:grid-cols-2"><Input placeholder="Nome completo" value={customer.name} onChange={(e)=>setCustomer({...customer,name:e.target.value})}/><Input type="email" placeholder="E-mail" value={customer.email} onChange={(e)=>setCustomer({...customer,email:e.target.value})}/><Input placeholder="Celular com DDD" value={customer.phone} onChange={(e)=>setCustomer({...customer,phone:e.target.value})}/><Input placeholder="CPF/CNPJ (quando exigido pelo gateway)" value={customer.cpfCnpj} onChange={(e)=>setCustomer({...customer,cpfCnpj:e.target.value})}/></div><div className="mt-5 flex flex-col items-center justify-between gap-4 md:flex-row"><p className="text-xs text-slate-500">Ao continuar, você aceita os Termos de Uso e a Política de Privacidade.</p><Button size="lg" onClick={createOrder} disabled={loading || customer.name.length < 3 || !customer.email.includes('@') || customer.phone.length < 10}>{loading ? <Loader2 className="animate-spin"/> : <LockKeyhole/>}<span className="ml-2">Gerar PIX de {brl(selected.priceCents)}</span></Button></div></Card>}
    </div>}

    {checkout && <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4 backdrop-blur-sm"><Card className="relative w-full max-w-lg p-7"><button aria-label="Fechar" onClick={()=>setCheckout(null)} className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 hover:bg-white/10"><X/></button><div className="text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-sky-400 text-slate-950"><LockKeyhole/></div><h3 className="mt-4 text-2xl font-black">Pague com PIX</h3><p className="mt-2 text-sm text-slate-400">A análise será liberada automaticamente após a confirmação.</p>{checkout.payment.qrCodeBase64 && <img className="mx-auto mt-5 h-52 w-52 rounded-xl bg-white p-3" alt="QR Code PIX" src={`data:image/png;base64,${checkout.payment.qrCodeBase64}`}/>}<div className="mt-5 rounded-xl bg-black/30 p-3 text-left"><div className="text-xs text-slate-500">PIX Copia e Cola</div><div className="mt-1 truncate text-sm text-slate-300">{checkout.payment.pixCopyPaste}</div></div><Button className="mt-3 w-full" variant="secondary" onClick={()=>navigator.clipboard.writeText(checkout.payment.pixCopyPaste || '')}><Copy size={17}/><span className="ml-2">Copiar código PIX</span></Button><Button className="mt-3 w-full" onClick={()=>location.href=`/consulta/${checkout.orderId}`}>Acompanhar análise <ChevronRight className="ml-1"/></Button><p className="mt-4 text-xs text-slate-500">No modo demonstração, a tela seguinte permite simular a confirmação sem dinheiro real.</p></div></Card></div>}
  </div>;
}
