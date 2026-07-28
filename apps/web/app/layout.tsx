import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AutoData 360° | Inteligência veicular',
  description: 'Consulte históricos, restrições e indicadores de risco de veículos em poucos minutos.',
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
