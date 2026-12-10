import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  fetchArticleBySlug,
  fetchAllArticles,
  generateSlug,
  formatDate,
} from "@/lib/api";
import { ArticlePaywall, FreeArticleCounter } from "@/components/ArticlePaywall";
import ReadingProgress from "@/components/ReadingProgress";
import SectionHeading from "@/components/SectionHeading";
import { displayPhoto } from "@/lib/photos";
import { isVisibleLocation } from "@/lib/supabase";
import { articleAuthorNode, publicArticleAuthor } from "@/lib/schema";

interface ArticlePageProps {
  params: { slug: string };
  searchParams?: { id?: string };
}

export const dynamicParams = true;
export const revalidate = 60;

export async function generateStaticParams() {
  const articles = await fetchAllArticles();
  return articles.map((article) => ({
    slug: article.slug || generateSlug(article.title),
  }));
}

// Card links look like /articles/<title-slug>?id=<article id>. Older shared
// links use /articles/<slug>-<short id> or /articles/<article id>. All work.
async function findArticle(slug: string, id?: string) {
  if (id) {
    const byId = await fetchArticleBySlug(id);
    if (byId) return byId;
  }
  return fetchArticleBySlug(slug);
}

export async function generateMetadata({
  params,
  searchParams,
}: ArticlePageProps): Promise<Metadata> {
  const article = await findArticle(params.slug, searchParams?.id);

  if (!article) {
    return { title: "Article Not Found" };
  }

  const url = `https://hamptonscoastal.com/articles/${article.slug}`;
  const author = publicArticleAuthor(article.author);
  // Never a stock photo as the share image.
  const sharePhoto = displayPhoto(article.imageUrl);

  return {
    title: article.title,
    description: article.excerpt,
    keywords: [article.category.name, article.location, "Hamptons real estate", "luxury homes", author],
    authors: [{ name: author }],
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt,
      url,
      siteName: "Hamptons Coastal",
      images: sharePhoto ? [{ url: sharePhoto, width: 1200, height: 630, alt: article.title }] : undefined,
      publishedTime: article.publishedAt,
      authors: [author],
      section: article.category.name,
      tags: [article.category.name, article.location, "Hamptons"],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
      images: sharePhoto ? [sharePhoto] : undefined,
    },
    alternates: { canonical: url },
    // Stories from markets that are switched off stay readable but are not indexed.
    ...(isVisibleLocation(article.location) ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function ArticlePage({ params, searchParams }: ArticlePageProps) {
  const article = await findArticle(params.slug, searchParams?.id);

  if (!article) {
    notFound();
  }

  const isPreview =
    article.approvalStatus !== "approved" &&
    article.approvalStatus !== null &&
    article.approvalStatus !== undefined;

  const allArticles = await fetchAllArticles();
  const relatedArticles = allArticles
    .filter((a) => a.category.slug === article.category.slug && a.id !== article.id && isVisibleLocation(a.location))
    .slice(0, 3);

  const heroPhoto = displayPhoto(article.imageUrl);
  // A trailing "Photo: ..." credit only makes sense when its photograph is shown.
  const isCredit = (p: string) => /^photo(:| by| courtesy)/i.test(p.trim());
  const allParagraphs = article.content.split(/\n\n+/).filter((p) => p.trim());
  const paragraphs = allParagraphs.filter((p) => !isCredit(p));
  const credits = heroPhoto ? allParagraphs.filter(isCredit) : [];
  const categoryHref = `/articles?category=${encodeURIComponent(article.category.slug)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    ...(heroPhoto ? { image: heroPhoto } : {}),
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    author: articleAuthorNode(article.author),
    publisher: {
      "@type": "Organization",
      name: "Hamptons Coastal",
      logo: { "@type": "ImageObject", url: "https://hamptonscoastal.com/logo.png" },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": `https://hamptonscoastal.com/articles/${article.slug}` },
    articleSection: article.category.name,
    keywords: [article.category.name, article.location, "Hamptons real estate"],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <ReadingProgress />

      <article>
        {isPreview && (
          <div className="border-b border-amber-300 bg-amber-50">
            <p className="mx-auto max-w-prose px-6 py-3 text-sm text-amber-900">
              Preview. This article is not yet published in the main feed. This link is for review only.
            </p>
          </div>
        )}

        <header className="mx-auto max-w-6xl px-6 pb-12 pt-16 text-center lg:pb-20 lg:pt-28">
          <p className="label flex flex-wrap justify-center gap-x-3 gap-y-1 text-snow/55">
            <Link href={categoryHref} className="text-snow underline-offset-4 hover:underline">
              {article.category.name}
            </Link>
            <span>{article.location}</span>
          </p>

          <h1 className="display-2 mx-auto mt-9 max-w-5xl text-snow">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="lede mx-auto mt-9 max-w-2xl italic text-snow/65">
              {article.excerpt}
            </p>
          )}

          <p className="meta mt-9">
            By {publicArticleAuthor(article.author)}, <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>,{" "}
            {article.readingTime} minute read
          </p>
        </header>

        <div className="mx-auto max-w-prose px-6">
          <FreeArticleCounter />
        </div>

        <ArticlePaywall slug={params.slug}>
          {heroPhoto && (
            <div className="mx-auto mb-14 max-w-page px-6 lg:mb-20 lg:px-12">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-panel sm:aspect-[16/9]">
                <Image src={heroPhoto} alt={article.title} fill className="object-cover" priority sizes="(max-width: 1312px) 100vw, 1312px" />
              </div>
            </div>
          )}

          <div className="mx-auto max-w-prose px-6 pb-20">
            <div className="article-content">
              {paragraphs.map((paragraph, index) => (
                <div key={index}>
                  <p>{paragraph}</p>
                  {index === 1 && article.pullQuote && (
                    <blockquote className="my-14 border-y border-rule py-10 text-center text-[1.75rem] italic leading-snug text-snow sm:text-[2.125rem]">
                      &ldquo;{article.pullQuote}&rdquo;
                    </blockquote>
                  )}
                </div>
              ))}
            </div>

            {credits.map((credit, index) => (
              <p key={index} className="meta mt-2">{credit.trim()}</p>
            ))}

            {article.photos && article.photos.length > 0 && (
              <div className="mt-14 space-y-10">
                <h2 className="border-t border-rule pt-8 text-[1.75rem] text-snow">Photos</h2>
                {article.photos.map((photo, index) => (
                  <figure key={index}>
                    <div className="relative aspect-[3/2] w-full overflow-hidden bg-panel">
                      <Image
                        src={photo.url}
                        alt={photo.caption || `${article.title}, photo ${index + 1}`}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 656px"
                      />
                    </div>
                    {photo.caption && <figcaption className="meta mt-3">{photo.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            )}

            <div className="mt-16 border border-rule bg-ink-deep p-9 text-snow sm:p-12">
              <h2 className="text-[1.875rem] leading-tight tracking-tight">Read more in the app</h2>
              <p className="mt-4 max-w-md leading-relaxed text-snow/70">
                Every article, plus property valuations, market reports and parcel maps for the Hamptons.
              </p>
              <Link href="/download" className="button-light mt-8">
                Get the app
              </Link>
            </div>
          </div>
        </ArticlePaywall>

        {relatedArticles.length > 0 && (
          <section className="on-stone bg-stone text-night">
            <div className="mx-auto max-w-page px-6 py-16 lg:px-12 lg:py-28">
              <SectionHeading title={`More in ${article.category.name}`} href={categoryHref} linkLabel="See all" onStone />
              <ul>
                {relatedArticles.map((related) => (
                  <li key={related.id} className="border-b border-night/20">
                    <Link
                      href={`/articles/${related.slug || generateSlug(related.title)}`}
                      className="ledger-row group grid items-baseline gap-x-12 gap-y-2 py-6 lg:grid-cols-12 lg:py-9"
                    >
                      <span className="label opacity-60 lg:col-span-3">
                        {related.location}
                        <span className="mt-3 block normal-case tracking-normal italic text-[0.9375rem]">{formatDate(related.publishedAt)}</span>
                      </span>
                      <span className="lg:col-span-9">
                        <span className="block max-w-4xl text-[1.1875rem] leading-snug md:text-[1.75rem]">{related.title}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </article>
    </>
  );
}
