"use client";

/**
 * ArticlePaywall - Disabled, all articles are now free
 * This component is kept for backwards compatibility but renders children directly
 */
export function ArticlePaywall({ 
  children, 
  slug 
}: { 
  children: React.ReactNode; 
  slug: string;
}) {
  // Paywall disabled - all articles are free
  return <>{children}</>;
}

/**
 * FreeArticleCounter - Disabled since articles are now unlimited
 * Returns null to render nothing
 */
export function FreeArticleCounter() {
  // Counter disabled - unlimited free articles
  return null;
}
