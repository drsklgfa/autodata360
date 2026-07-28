const api = process.env.API_PUBLIC_URL ?? 'http://localhost:3001';
const health = await fetch(`${api}/v1/health`);
if (!health.ok) throw new Error(`Healthcheck falhou: ${health.status}`);
const products = await fetch(`${api}/v1/catalog/products`);
if (!products.ok || !(await products.json()).length) throw new Error('Catálogo indisponível.');
console.log('Smoke test concluído com sucesso.');
