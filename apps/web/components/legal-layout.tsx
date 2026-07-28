import Link from 'next/link';
import { Logo } from './logo';

export function LegalLayout({ title, updated = '27 de julho de 2026', children }: { title: string; updated?: string; children: React.ReactNode }) {
  return <main className="min-h-screen bg-ink px-5 py-7">
    <div className="mx-auto max-w-4xl">
      <header className="flex items-center justify-between"><Link href="/"><Logo/></Link><Link className="text-sm text-sky-300 hover:text-sky-200" href="/">Voltar</Link></header>
      <article className="glass mt-10 rounded-2xl p-6 md:p-10">
        <h1 className="text-3xl font-black md:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-slate-500">Última atualização: {updated}</p>
        <div className="mt-8 space-y-7 leading-relaxed text-slate-300 [&_h2]:text-xl [&_h2]:font-black [&_h2]:text-white [&_a]:text-sky-300 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">{children}</div>
      </article>
    </div>
  </main>;
}
