import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const ALLOWED_CRAWLERS = [
  '*',
  'OAI-SearchBot',
  'GPTBot',
  'PerplexityBot',
  'ClaudeBot',
  'Googlebot',
  'Bingbot',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: ALLOWED_CRAWLERS.map((userAgent) => ({
      userAgent,
      allow: '/',
    })),
    sitemap: 'https://shloktiwari.dev/sitemap.xml',
  };
}
