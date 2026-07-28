import type { MetadataRoute } from 'next';
export default function manifest(): MetadataRoute.Manifest { return { name: 'AutoData 360°', short_name: 'AutoData 360', description: 'Inteligência veicular e AutoScore.', start_url: '/', display: 'standalone', background_color: '#07101f', theme_color: '#07101f' }; }
