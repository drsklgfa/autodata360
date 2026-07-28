import type { MetadataRoute } from 'next';
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_WEB_URL ?? 'https://seudominio.com.br';
  return ['', '/termos', '/privacidade', '/reembolso', '/suporte'].map((path) => ({ url: `${base}${path}`, lastModified: new Date(), changeFrequency: path ? 'monthly' : 'weekly', priority: path ? 0.4 : 1 }));
}
