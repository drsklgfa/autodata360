import type { MetadataRoute } from 'next';
export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_WEB_URL ?? 'https://seudominio.com.br';
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/consulta'] }], sitemap: `${base}/sitemap.xml` };
}
