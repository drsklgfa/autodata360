'use client';

import { useEffect, useState } from 'react';
import { Download, FileText, Loader2, LogIn, LogOut, UserPlus } from 'lucide-react';
import { api } from '../lib/api';
import { brl } from '../lib/utils';
import { Logo } from './logo';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';

type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  user: { id: string; email: string; role: string };
};

type CustomerOrder = {
  orderId: string;
  plate: string;
  product: { code: string; name: string };
  amountCents: number;
  status: string;
  paymentStatus?: string;
  report: null | {
    id: string;
    status: string;
    autoscoreScore?: number;
    pdfAvailable: boolean;
  };
  createdAt: string;
};

export function CustomerAccount() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [accessToken, setAccessToken] = useState('');
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const saved = sessionStorage.getItem('autodata:customer-access-token');
    if (saved) {
      setAccessToken(saved);
      void loadOrders(saved);
    }
  }, []);

  async function authenticate() {
    setBusy(true);
    setError('');
    try {
      const path = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload = mode === 'login'
        ? { email: form.email, password: form.password }
        : form;
      const result = await api<AuthResponse>(path, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      sessionStorage.setItem('autodata:customer-access-token', result.accessToken);
      sessionStorage.setItem('autodata:customer-refresh-token', result.refreshToken);
      setAccessToken(result.accessToken);
      await loadOrders(result.accessToken);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível entrar.');
    } finally {
      setBusy(false);
    }
  }

  async function loadOrders(token = accessToken) {
    try {
      setOrders(await api<CustomerOrder[]>('/orders/mine', {
        headers: { Authorization: `Bearer ${token}` },
      }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível carregar os pedidos.');
    }
  }

  async function downloadReport(reportId: string) {
    try {
      const result = await api<{ url: string }>(`/reports/${reportId}/download-auth`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      window.location.href = result.url;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível gerar o link do PDF.');
    }
  }

  function logout() {
    sessionStorage.removeItem('autodata:customer-access-token');
    sessionStorage.removeItem('autodata:customer-refresh-token');
    setAccessToken('');
    setOrders([]);
  }

  if (!accessToken) {
    return <main className="grid min-h-screen place-items-center bg-ink bg-grid bg-[size:44px_44px] p-5">
      <Card className="w-full max-w-lg p-7 md:p-9">
        <Logo />
        <h1 className="mt-8 text-3xl font-black">Minha conta</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          Entre para visualizar consultas vinculadas ao seu e-mail. Comprou sem senha? Crie a conta com o mesmo e-mail para recuperar os pedidos.
        </p>
        <div className="mt-6 grid grid-cols-2 rounded-xl bg-black/20 p-1">
          <button className={`rounded-lg px-4 py-3 text-sm font-bold ${mode === 'login' ? 'bg-sky-400 text-slate-950' : 'text-slate-400'}`} onClick={() => setMode('login')}>Entrar</button>
          <button className={`rounded-lg px-4 py-3 text-sm font-bold ${mode === 'register' ? 'bg-sky-400 text-slate-950' : 'text-slate-400'}`} onClick={() => setMode('register')}>Criar conta</button>
        </div>
        <div className="mt-5 space-y-3">
          {mode === 'register' && <>
            <Input placeholder="Nome completo" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            <Input placeholder="Celular com DDD" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
          </>}
          <Input type="email" placeholder="E-mail" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          <Input type="password" placeholder="Senha com pelo menos 10 caracteres" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
          <Button className="w-full" onClick={authenticate} disabled={busy || !form.email.includes('@') || form.password.length < 10 || (mode === 'register' && form.name.length < 3)}>
            {busy ? <Loader2 className="animate-spin" /> : mode === 'login' ? <LogIn /> : <UserPlus />}
            <span className="ml-2">{mode === 'login' ? 'Entrar' : 'Criar conta e recuperar pedidos'}</span>
          </Button>
        </div>
        {error && <p className="mt-4 rounded-xl bg-red-400/10 p-3 text-sm text-red-200">{error}</p>}
        <a href="/" className="mt-6 block text-center text-sm text-sky-300">Voltar para a consulta</a>
      </Card>
    </main>;
  }

  return <main className="min-h-screen bg-ink bg-grid bg-[size:44px_44px] px-5 py-7">
    <div className="mx-auto max-w-6xl">
      <header className="flex items-center justify-between">
        <Logo />
        <Button variant="secondary" onClick={logout}><LogOut size={17} /><span className="ml-2">Sair</span></Button>
      </header>
      <div className="mt-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div><span className="text-sm font-bold text-sky-300">ÁREA DO CLIENTE</span><h1 className="mt-2 text-4xl font-black">Minhas consultas</h1></div>
        <Button variant="secondary" onClick={() => loadOrders()}>Atualizar pedidos</Button>
      </div>
      {error && <p className="mt-5 rounded-xl bg-red-400/10 p-4 text-red-200">{error}</p>}
      <div className="mt-7 grid gap-4">
        {orders.length === 0 && <Card className="p-8 text-center text-slate-400">Nenhuma consulta vinculada a este e-mail.</Card>}
        {orders.map((order) => <Card className="p-5 md:p-6" key={order.orderId}>
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-sky-400/10 text-sky-300"><FileText /></div>
              <div>
                <div className="text-xs font-bold uppercase tracking-[.16em] text-slate-500">{order.product.name}</div>
                <div className="mt-1 text-xl font-black">Placa {order.plate}</div>
                <div className="mt-1 text-sm text-slate-400">{new Date(order.createdAt).toLocaleString('pt-BR')} • {brl(order.amountCents)}</div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-white/10 bg-black/20 px-4 py-2 text-sm font-bold">{order.status.replaceAll('_', ' ')}</span>
              {order.report?.autoscoreScore != null && <span className="rounded-full bg-sky-400 px-4 py-2 text-sm font-black text-slate-950">AutoScore {order.report.autoscoreScore}</span>}
              {order.report?.pdfAvailable && <Button onClick={() => downloadReport(order.report!.id)}><Download size={17} /><span className="ml-2">Baixar PDF</span></Button>}
            </div>
          </div>
        </Card>)}
      </div>
    </div>
  </main>;
}
