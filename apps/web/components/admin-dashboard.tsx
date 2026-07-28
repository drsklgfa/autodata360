'use client';

import { useEffect, useState } from 'react';
import { BarChart3, CircleDollarSign, FileCheck2, LogIn, RefreshCw, RotateCcw, Users } from 'lucide-react';
import { api } from '../lib/api';
import { brl } from '../lib/utils';
import { Logo } from './logo';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';

type OrderRow = {
  id: string;
  plate: string;
  product: string;
  status: string;
  payment?: string;
  report?: string;
  amountCents: number;
};

type Overview = {
  metrics: {
    users: number;
    orders: number;
    paid: number;
    ready: number;
    revenueCents: number;
    providerCostCents: number;
    estimatedGrossMarginCents: number;
  };
  recentOrders: OrderRow[];
};

export function AdminDashboard() {
  const [token, setToken] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState('');
  const [busyOrder, setBusyOrder] = useState('');

  useEffect(() => {
    const saved = sessionStorage.getItem('autodata:admin-token');
    if (saved) {
      setToken(saved);
      void load(saved);
    }
  }, []);

  async function login() {
    try {
      setError('');
      const result = await api<{ accessToken: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      sessionStorage.setItem('autodata:admin-token', result.accessToken);
      setToken(result.accessToken);
      await load(result.accessToken);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Falha no login.');
    }
  }

  async function load(currentToken = token) {
    try {
      setData(await api<Overview>('/admin/overview', {
        headers: { Authorization: `Bearer ${currentToken}` },
      }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Falha ao carregar painel.');
    }
  }

  async function reprocess(orderId: string) {
    setBusyOrder(orderId);
    try {
      await api(`/admin/orders/${orderId}/reprocess`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Falha ao reprocessar.');
    } finally {
      setBusyOrder('');
    }
  }

  async function refund(orderId: string) {
    const reason = window.prompt('Informe o motivo do estorno:');
    if (!reason || reason.trim().length < 5) return;
    setBusyOrder(orderId);
    try {
      await api(`/admin/orders/${orderId}/refund`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ reason }),
      });
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Falha ao estornar.');
    } finally {
      setBusyOrder('');
    }
  }

  if (!token) {
    return <main className="grid min-h-screen place-items-center bg-ink p-5">
      <Card className="w-full max-w-md p-7">
        <Logo />
        <h1 className="mt-8 text-2xl font-black">Acesso administrativo</h1>
        <p className="mt-2 text-sm text-slate-400">Entre com o administrador criado pelo seed.</p>
        <div className="mt-6 space-y-3">
          <Input type="email" placeholder="E-mail" value={email} onChange={(event) => setEmail(event.target.value)} />
          <Input type="password" placeholder="Senha" value={password} onChange={(event) => setPassword(event.target.value)} />
          <Button className="w-full" onClick={login}><LogIn /><span className="ml-2">Entrar</span></Button>
        </div>
        {error && <p className="mt-4 text-sm text-red-300">{error}</p>}
      </Card>
    </main>;
  }

  return <main className="min-h-screen bg-ink p-5 md:p-8">
    <div className="mx-auto max-w-7xl">
      <div className="flex items-center justify-between"><Logo /><Button variant="secondary" onClick={() => load()}>Atualizar painel</Button></div>
      <h1 className="mt-10 text-3xl font-black">Visão comercial</h1>
      {error && <p className="mt-4 rounded-xl bg-red-400/10 p-4 text-red-300">{error}</p>}
      {data && <>
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {[
            { Icon: Users, label: 'Usuários', value: data.metrics.users },
            { Icon: BarChart3, label: 'Pedidos', value: data.metrics.orders },
            { Icon: FileCheck2, label: 'Laudos prontos', value: data.metrics.ready },
            { Icon: CircleDollarSign, label: 'Margem estimada', value: brl(data.metrics.estimatedGrossMarginCents) },
          ].map(({ Icon, label, value }) => <Card className="p-5" key={label}><Icon className="text-sky-300" /><div className="mt-4 text-sm text-slate-400">{label}</div><div className="mt-1 text-2xl font-black">{value}</div></Card>)}
        </div>
        <Card className="mt-6 overflow-hidden">
          <div className="border-b border-white/10 p-5"><h2 className="font-black">Pedidos recentes</h2></div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="text-slate-500"><tr>{['Pedido', 'Placa', 'Produto', 'Status', 'Pagamento', 'Valor', 'Ações'].map((heading) => <th className="p-4" key={heading}>{heading}</th>)}</tr></thead>
              <tbody>{data.recentOrders.map((order) => <tr className="border-t border-white/5" key={order.id}>
                <td className="p-4 font-mono text-xs">{order.id.slice(-10)}</td><td className="p-4 font-bold">{order.plate}</td><td className="p-4">{order.product}</td><td className="p-4">{order.status}</td><td className="p-4">{order.payment || '-'}</td><td className="p-4">{brl(order.amountCents)}</td>
                <td className="p-4"><div className="flex gap-2"><Button size="sm" variant="secondary" disabled={busyOrder === order.id || order.payment !== 'PAID'} onClick={() => reprocess(order.id)}><RefreshCw size={15} /><span className="ml-1">Reprocessar</span></Button><Button size="sm" variant="ghost" disabled={busyOrder === order.id || order.payment !== 'PAID' || ['QUEUED', 'PROCESSING'].includes(order.status)} onClick={() => refund(order.id)}><RotateCcw size={15} /><span className="ml-1">Estornar</span></Button></div></td>
              </tr>)}</tbody>
            </table>
          </div>
        </Card>
      </>}
    </div>
  </main>;
}
