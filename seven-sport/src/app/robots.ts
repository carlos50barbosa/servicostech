import type { MetadataRoute } from 'next';
import { site } from '@/data/site';
/** Gerado em build: com `output: export` o Next exige a rota estática explicitamente. */
export const dynamic = 'force-static';

/**
 * Gerado em /seven-sport/robots.txt. Os crawlers só leem o robots.txt da raiz
 * do domínio (servido pelo server.js central), então este arquivo é informativo:
 * o `host` é omitido porque o site vive sob um subcaminho, não num host próprio.
 */

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
