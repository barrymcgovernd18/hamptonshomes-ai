import { MetadataRoute } from 'next'

// Crawl is open to everyone, including the AI search and assistant crawlers, except private or per-person screens:
// shared agent carts, article previews and API routes. Each named crawler gets the same rules (a crawler that has its own
// group does not read the * group).
const PRIVATE = ['/api/', '/cart/', '/preview/']

const AI_CRAWLERS = [
  'GPTBot',
  'ChatGPT-User',
  'OAI-SearchBot',
  'ClaudeBot',
  'Claude-Web',
  'Claude-SearchBot',
  'Claude-User',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'GoogleOther',
  'Applebot',
  'Applebot-Extended',
  'Bingbot',
  'DuckAssistBot',
  'Meta-ExternalAgent',
  'Amazonbot',
  'cohere-ai',
  'MistralAI-User',
  'YouBot',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE },
      { userAgent: AI_CRAWLERS, allow: '/', disallow: PRIVATE },
    ],
    sitemap: 'https://hamptonscoastal.com/sitemap.xml',
  }
}
