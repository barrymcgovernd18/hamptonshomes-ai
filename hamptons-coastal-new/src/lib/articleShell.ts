import { fetchArticleBySlug } from '@/lib/api'
import { displayPhoto } from '@/lib/photos'
import { isVisibleLocation, slugify } from '@/lib/supabase'
import { LOGO_URL, SITE_ORG_ID, articleAuthorNode, publicArticleAuthor } from '@/lib/schema'
import { APP_ID, BRAND_IMAGE, HTML_HEADERS, SITE, escText, fallbackRedirect, fetchWebAppHtml, injectHead, realPhoto } from '@/lib/webShell'

/** /articles/<slug or id> and /article/<id>: the web app's article screen with this story's own link preview. */
export async function articleResponse(slug: string, id: string | undefined, strict: boolean): Promise<Response> {
  const lookup = async () => {
    if (id) {
      const byId = await fetchArticleBySlug(id)
      if (byId) return byId
    }
    return fetchArticleBySlug(slug)
  }
  const [html, article] = await Promise.all([fetchWebAppHtml(), lookup()])
  if (!html) return fallbackRedirect(`/article/${encodeURIComponent(id || slug)}`)

  if (!article) {
    const body = injectHead(html, `${SITE}/articles/${slug}`, {
      title: 'Hamptons Coastal',
      description: 'Hamptons real estate: listings, the Daily Brief, market news, reports, comps and parcels.',
      image: BRAND_IMAGE,
      robots: 'noindex, follow',
    })
    return new Response(body, { status: strict ? 404 : 200, headers: HTML_HEADERS })
  }

  // Same address the sitemap lists: title slug plus ?id=
  const canonical = `${SITE}/articles/${slugify(article.title)}?id=${article.id}`
  const author = publicArticleAuthor(article.author)
  // The real hero photo only: never a stock image, never EELI. No photo means the Hamptons Coastal share image.
  // The hero first; if it is stock or the share card, the first real photo attached to the story.
  const photo =
    realPhoto(displayPhoto(article.imageUrl)) ||
    (article.photos || []).map((p) => realPhoto(displayPhoto(p.url))).find((u): u is string => !!u) ||
    null
  const isPreview = !!article.approvalStatus && article.approvalStatus !== 'approved'
  // Stories from markets that are switched off, and unapproved previews, stay readable but are not indexed.
  const indexable = isVisibleLocation(article.location) && !isPreview
  const title = `${article.title} | Hamptons Coastal`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    description: article.excerpt,
    ...(photo ? { image: [photo] } : { image: [BRAND_IMAGE] }),
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    author: articleAuthorNode(article.author),
    publisher: { '@type': 'Organization', '@id': SITE_ORG_ID, name: 'Hamptons Coastal', url: SITE, logo: { '@type': 'ImageObject', url: LOGO_URL } },
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
    url: canonical,
    inLanguage: 'en-US',
    isAccessibleForFree: true,
    articleSection: article.category.name,
    keywords: [article.category.name, article.location, 'Hamptons real estate'],
    wordCount: article.content.split(/\s+/).filter(Boolean).length,
  }

  const paragraphs = article.content.split(/\n\n+/).filter((p) => p.trim() && !/^photo(:| by| courtesy)/i.test(p.trim()))
  const noscript =
    `<main><p>${escText(article.category.name)}</p><h1>${escText(article.title)}</h1><p>${escText(author)}</p>` +
    paragraphs.map((p) => `<p>${escText(p)}</p>`).join('') +
    `<p><a href="${SITE}/articles">More Hamptons real estate news</a> | <a href="https://apps.apple.com/us/app/hamptons-coastal/id${APP_ID}">Get the free Hamptons Coastal app</a></p></main>`

  const body = injectHead(html, canonical, {
    title,
    description: article.excerpt,
    image: photo || BRAND_IMAGE,
    imageAlt: photo ? article.title : undefined,
    ogType: 'article',
    robots: indexable ? 'index, follow' : 'noindex, follow',
    jsonLd,
    noscript,
    // The app's article screen is /article/<id>; show that screen for this address.
    bootPath: `/article/${encodeURIComponent(article.id)}`,
  })
  return new Response(body, { status: 200, headers: HTML_HEADERS })
}
