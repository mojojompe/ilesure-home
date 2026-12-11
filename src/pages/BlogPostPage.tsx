import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft01Icon, Clock01Icon, News01Icon, Alert02Icon } from '@hugeicons/react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { MarkdownContent } from '../components/ui/Markdown';
import { useSEO } from '../hooks/useSEO';
import { fetchBlogPost, type BlogPostResult } from '../api/site';
import { BLOG_CATEGORY_LABELS, formatLongDate, type BlogSummary } from '../lib/siteContent';

const focusRing = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-mustard focus-visible:ring-offset-2 focus-visible:ring-offset-cream';

type State = { stage: 'loading' } | { stage: 'missing' } | { stage: 'failed' } | { stage: 'ready'; data: BlogPostResult };

function RelatedCard({ post }: { post: BlogSummary }) {
  return (
    <Link to={`/blog/${post.slug}`} className={`group clay-card overflow-hidden flex flex-col ${focusRing}`}>
      <div className="aspect-[16/10] bg-gradient-to-br from-mustard-100 via-cream-200 to-brown-100 overflow-hidden relative">
        {post.coverImageUrl ? (
          <img src={post.coverImageUrl} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <News01Icon size={32} className="absolute inset-0 m-auto text-brown/25" />
        )}
      </div>
      <div className="p-5">
        <p className="text-[10px] font-black uppercase tracking-wider text-mustard-700">{BLOG_CATEGORY_LABELS[post.category]}</p>
        <p className="mt-1.5 font-extrabold text-brown leading-snug group-hover:text-brown-dark">{post.title}</p>
      </div>
    </Link>
  );
}

/** /blog/:slug, one published post. */
export function BlogPostPage() {
  const { slug = '' } = useParams();
  const [state, setState] = useState<State>({ stage: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchBlogPost(slug, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      if (result === 'missing') setState({ stage: 'missing' });
      else if (!result) setState({ stage: 'failed' });
      else setState({ stage: 'ready', data: result });
    });
    return () => controller.abort();
  }, [slug, attempt]);

  const post = state.stage === 'ready' ? state.data.post : null;

  useSEO({
    title: post ? post.title : state.stage === 'missing' ? 'Post not found' : 'The iléSure Blog',
    description: post?.excerpt || 'Guides, tips and news for finding your sure home in Nigeria.',
    canonical: `/blog/${slug}`,
    ogImage: post?.coverImageUrl || undefined,
    structuredData: post
      ? {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt || post.publishedAt,
          author: { '@type': 'Organization', name: post.authorName },
          publisher: { '@type': 'Organization', name: 'iléSure' },
          ...(post.coverImageUrl ? { image: post.coverImageUrl } : {}),
          mainEntityOfPage: `https://ilesure.com/blog/${post.slug}`,
        }
      : undefined,
  });

  const date = post ? formatLongDate(post.publishedAt) : '';

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen flex flex-col bg-cream text-brown">
      <Navbar />

      <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-24">
        <div className="max-w-3xl mx-auto">
          <Link to="/blog" className={`inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-brown-light hover:text-brown rounded-pill ${focusRing}`}>
            <ArrowLeft01Icon size={16} /> All posts
          </Link>

          {state.stage === 'loading' && (
            <div className="mt-6 space-y-4" role="status" aria-label="Loading the post">
              <div className="h-4 w-32 rounded bg-cream-200 animate-pulse" />
              <div className="h-10 w-full rounded bg-cream-200 animate-pulse" />
              <div className="aspect-[16/9] rounded-clay bg-cream-200 animate-pulse" />
            </div>
          )}

          {(state.stage === 'missing' || state.stage === 'failed') && (
            <div className="mt-6 clay-card p-10 text-center">
              <Alert02Icon size={32} className="text-mustard mx-auto" />
              <h1 className="mt-3 text-2xl font-extrabold text-brown">
                {state.stage === 'missing' ? 'This post is not available' : 'We could not load this post'}
              </h1>
              <p className="mt-2 text-brown-light">
                {state.stage === 'missing' ? 'It may have been moved or taken down.' : 'Please check your connection and try again.'}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {state.stage === 'failed' && (
                  <button type="button" onClick={() => { setState({ stage: 'loading' }); setAttempt((n) => n + 1); }} className={`px-6 min-h-[44px] rounded-pill bg-mustard text-white font-bold ${focusRing}`}>
                    Try again
                  </button>
                )}
                <Link to="/blog" className={`inline-flex items-center px-6 min-h-[44px] rounded-pill border-2 border-brown text-brown font-bold ${focusRing}`}>
                  See all posts
                </Link>
              </div>
            </div>
          )}

          {post && state.stage === 'ready' && (
            <>
              <article className="mt-4">
                <header className="space-y-4">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-brown-light">
                    <Link to={`/blog?category=${post.category}`} className={`px-3 py-1 rounded-pill bg-mustard-50 border border-mustard-200 text-mustard-700 uppercase tracking-wider text-[11px] font-black hover:border-mustard ${focusRing}`}>
                      {BLOG_CATEGORY_LABELS[post.category]}
                    </Link>
                    {date && <time dateTime={post.publishedAt}>{date}</time>}
                    <span className="inline-flex items-center gap-1"><Clock01Icon size={14} /> {post.readMinutes} min read</span>
                  </p>
                  <h1 className="text-3xl sm:text-5xl font-black text-brown tracking-tight leading-tight">{post.title}</h1>
                  {post.excerpt && <p className="text-lg sm:text-xl text-brown-light leading-relaxed">{post.excerpt}</p>}
                  <p className="text-sm font-semibold text-brown">By {post.authorName}</p>
                </header>

                {post.coverImageUrl && (
                  <img src={post.coverImageUrl} alt="" className="mt-8 w-full aspect-[16/9] object-cover rounded-clay shadow-clay" />
                )}

                <div className="mt-8">
                  <MarkdownContent source={post.body} />
                </div>

                {post.tags.length > 0 && (
                  <ul aria-label="Tags" className="mt-10 flex flex-wrap gap-2">
                    {post.tags.map((t) => (
                      <li key={t} className="px-3 py-1 rounded-pill bg-white border border-cream-200 text-xs font-semibold text-brown-light">#{t}</li>
                    ))}
                  </ul>
                )}
              </article>

              <aside className="mt-14 clay-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-lg font-extrabold text-brown">Looking for a place?</p>
                  <p className="text-brown-light">Browse verified listings near your campus.</p>
                </div>
                <Link to="/discover" className={`inline-flex items-center justify-center px-6 min-h-[48px] rounded-pill bg-mustard text-white font-bold shadow-float-mustard ${focusRing}`}>
                  Find a home
                </Link>
              </aside>

              {state.data.related.length > 0 && (
                <section aria-labelledby="related-posts" className="mt-16">
                  <h2 id="related-posts" className="text-2xl font-extrabold text-brown mb-5">Keep reading</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    {state.data.related.map((r) => <RelatedCard key={r.id} post={r} />)}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </motion.div>
  );
}
