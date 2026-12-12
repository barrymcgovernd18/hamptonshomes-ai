import { fetchArticleBySlug } from '@/lib/api'
import { displayPhoto } from '@/lib/photos'
import { isVisibleLocation, slugify } from '@/lib/supabase'
import { articleAuthorNode, publicArticleAuthor } from '@/lib/schema'
import { BRAND_IMAGE, HTML_HEADERS, SITE, escText, fallbackRedirect, fetchWebAppHtml, injectHead, realPhoto } from '@/lib/webShell'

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
  const photo = realPhoto(displayPhoto(article.imageUrl))
  const isPreview = !!article.approvalStatus && article.approvalStatus !== 'approved'
  // Stories from markets that are switched off, and unapproved previews, stay readable but are not indexed.
  const indexable = isVisibleLocation(article.location) && !isPreview
  const title = `${article.title} | Hamptons Coastal`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    ...(photo ? { image: photo } : {}),
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    author: articleAuthorNode(article.author),
    publisher: { '@type': 'Organization', name: 'Hamptons Coastal', logo: { '@type': 'ImageObject', url: `${SITE}/logo.png` } },
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
    articleSection: article.category.name,
    keywords: [article.category.name, article.location, 'Hamptons real estate'],
  }

  const paragraphs = article.content.split(/\n\n+/).filter((p) => p.trim() && !/^photo(:| by| courtesy)/i.test(p.trim()))
  const noscript =
    `<main><p>${escText(article.category.name)}</p><h1>${escText(article.title)}</h1><p>${escText(author)}</p>` +
    paragraphs.map((p) => `<p>${escText(p)}</p>`).join('') +
    '</main>'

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
