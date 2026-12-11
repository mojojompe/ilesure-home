import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { News01Icon, Clock01Icon, Location01Icon, ArrowRight01Icon, Alert02Icon } from '@hugeicons/react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { ContentPageHeader } from '../components/sections/ContentPageHeader';
import { useSEO } from '../hooks/useSEO';
import { useSiteContent } from '../hooks/useSiteContent';
import { fetchBlogPage, fetchLatestListings } from '../api/site';
import {
  BLOG_CATEGORIES, BLOG_CATEGORY_LABELS, formatLongDate, isBlogCategory,
  type BlogCategory, type BlogSummary, type ListingCard,
} from '../lib/siteContent';

const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] as const },
};

const focusRing = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-mustard focus-visible:ring-offset-2 focus-visible:ring-offset-cream';

function Cover({ post, className }: { post: BlogSummary; className: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-mustard-100 via-cream-200 to-brown-100 ${className}`}>
      {post.coverImageUrl && !failed ? (
        <img src={post.coverImageUrl} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <News01Icon size={40} className="text-brown/25" />
        </div>
      )}
    </div>
  );
}

function Meta({ post }: { post: BlogSummary }) {
  const date = formatLongDate(post.publishedAt);
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-brown-light">
      <span className="px-2.5 py-1 rounded-pill bg-mustard-50 border border-mustard-200 text-mustard-700 uppercase tracking-wider text-[10px] font-black">
        {BLOG_CATEGORY_LABELS[post.category]}
      </span>
      {date && <time dateTime={post.publishedAt}>{date}</time>}
      <span className="inline-flex items-center gap-1"><Clock01Icon size={12} /> {post.readMinutes} min read</span>
    </p>
  );
}

function FeaturedPost({ post }: { post: BlogSummary }) {
  return (
    <Link to={`/blog/${post.slug}`} className={`group block clay-card overflow-hidden md:grid md:grid-cols-2 ${focusRing}`}>
      <Cover post={post} className="aspect-[16/10] md:aspect-auto md:h-full min-h-[220px]" />
      <div className="p-6 sm:p-10 flex flex-col justify-center gap-4">
        <Meta post={post} />
        <h2 className="text-2xl sm:text-3xl font-extrabold text-brown leading-tight group-hover:text-brown-dark">{post.title}</h2>
        {post.excerpt && <p className="text-brown-light leading-relaxed">{post.excerpt}</p>}
        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-brown">
          Read the post <ArrowRight01Icon size={16} className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

function PostCard({ post }: { post: BlogSummary }) {
  return (
    <Link to={`/blog/${post.slug}`} className={`group flex flex-col clay-card overflow-hidden h-full ${focusRing}`}>
      <Cover post={post} className="aspect-[16/10]" />
      <div className="p-6 flex flex-col gap-3 flex-1">
        <Meta post={post} />
        <h3 className="text-lg font-extrabold text-brown leading-snug group-hover:text-brown-dark">{post.title}</h3>
        {post.excerpt && <p className="text-sm text-brown-light leading-relaxed line-clamp-3">{post.excerpt}</p>}
      </div>
    </Link>
  );
}

/** The newest listings on iléSure, built automatically: keeps the page useful even with few posts. */
function NewListingsStrip({ listings }: { listings: ListingCard[] }) {
  if (listings.length === 0) return null;
  return (
    <section aria-labelledby="new-on-ilesure" className="mt-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
        <div>
          <h2 id="new-on-ilesure" className="text-2xl sm:text-3xl font-extrabold text-brown">New on iléSure</h2>
          <p className="text-brown-light mt-1">The latest places listed by verified agents and landlords.</p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {listings.map((l) => (
          <a key={l.id} href={l.url} className={`group clay-card overflow-hidden flex flex-col ${focusRing}`}>
            <div className="aspect-[4/3] overflow-hidden bg-cream-200">
              <img src={l.imageUrl} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <div className="p-5 flex flex-col gap-1.5">
              <p className="font-bold text-brown leading-snug line-clamp-2">{l.title}</p>
              <p className="flex items-center justify-between gap-3 text-sm">
                {l.area ? <span className="inline-flex items-center gap-1 text-brown-light"><Location01Icon size={14} /> {l.area}</span> : <span />}
                {l.priceText && <span className="font-extrabold text-brown whitespace-nowrap">{l.priceText}</span>}
              </p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="clay-card overflow-hidden">
          <div className="aspect-[16/10] bg-cream-200 animate-pulse" />
          <div className="p-6 space-y-3">
            <div className="h-3 w-1/3 rounded bg-cream-200 animate-pulse" />
            <div className="h-5 w-4/5 rounded bg-cream-200 animate-pulse" />
            <div className="h-3 w-full rounded bg-cream-100 animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}

type LoadState = 'loading' | 'ready' | 'failed';

export function BlogPage() {
  const [params, setParams] = useSearchParams();
  const rawCategory = params.get('category');
  const category: BlogCategory | null = isBlogCategory(rawCategory) ? rawCategory : null;

  const [posts, setPosts] = useState<BlogSummary[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [state, setState] = useState<LoadState>('loading');
  const [loadingMore, setLoadingMore] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const listings = useSiteContent('latest-listings', fetchLatestListings) ?? [];

  useSEO({
    title: category ? `${BLOG_CATEGORY_LABELS[category]}: The iléSure Blog` : 'The iléSure Blog',
    description: 'Guides, tips and news for students and agents finding and letting homes in Nigeria.',
    canonical: category ? `/blog?category=${category}` : '/blog',
  });

  useEffect(() => {
    const controller = new AbortController();
    fetchBlogPage(category, 1, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      if (!result) { setState('failed'); return; }
      setPosts(result.items);
      setPage(1);
      setPages(result.pages);
      setState('ready');
    });
    return () => controller.abort();
  }, [category, attempt]);

  const chooseCategory = (next: BlogCategory | null) => {
    if (next === category) return;
    setState('loading');
    const query = new URLSearchParams(params);
    if (next) query.set('category', next);
    else query.delete('category');
    setParams(query, { replace: true });
  };

  const loadMore = useCallback(async () => {
    setLoadingMore(true);
    const result = await fetchBlogPage(category, page + 1);
    setLoadingMore(false);
    if (!result) return;
    setPosts((prev) => [...prev, ...result.items.filter((p) => !prev.some((q) => q.id === p.id))]);
    setPage(result.page);
    setPages(result.pages);
  }, [category, page]);

  const [featured, ...rest] = posts;
  // The newest post leads the unfiltered list; a category view is a plain grid.
  const showFeatured = !category && !!featured;
  const gridPosts = showFeatured ? rest : posts;

  const pill = (value: BlogCategory | null, label: string) => {
    const active = value === category;
    return (
      <button
        key={label}
        type="button"
        aria-pressed={active}
        onClick={() => chooseCategory(value)}
        className={`px-4 min-h-[44px] rounded-pill text-sm font-bold border transition-colors ${focusRing} ${
          active ? 'bg-brown text-white border-brown' : 'bg-white text-brown border-cream-200 hover:border-mustard'
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <motion.div {...pageTransition} className="min-h-screen flex flex-col bg-cream text-brown relative">
      <Navbar />

      <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-32 sm:pt-40 pb-24 relative z-10">
        <div className="max-w-6xl mx-auto">
          <ContentPageHeader
            eyebrow="Blog"
            icon={<News01Icon size={14} />}
            title="The iléSure Blog"
            subtext="Guides, tips and news for finding your sure home in Nigeria."
          />

          <nav aria-label="Blog categories" className="mt-10 flex flex-wrap justify-center gap-2">
            {pill(null, 'All')}
            {BLOG_CATEGORIES.map((c) => pill(c, BLOG_CATEGORY_LABELS[c]))}
          </nav>

          <div className="mt-10" aria-live="polite" aria-busy={state === 'loading'}>
            {state === 'loading' && <SkeletonGrid />}

            {state === 'failed' && (
              <div className="clay-card p-10 text-center max-w-lg mx-auto">
                <Alert02Icon size={32} className="text-mustard mx-auto" />
                <h2 className="mt-3 text-xl font-bold text-brown">We could not load the blog</h2>
                <p className="mt-1 text-brown-light">Please check your connection and try again.</p>
                <button type="button" onClick={() => { setState('loading'); setAttempt((n) => n + 1); }} className={`mt-5 px-6 min-h-[44px] rounded-pill bg-mustard text-white font-bold ${focusRing}`}>
                  Try again
                </button>
              </div>
            )}

            {state === 'ready' && posts.length === 0 && (
              <div className="clay-card p-10 text-center max-w-lg mx-auto">
                <h2 className="text-xl font-bold text-brown">{category ? `No ${BLOG_CATEGORY_LABELS[category].toLowerCase()} posts yet` : 'New articles are on the way'}</h2>
                <p className="mt-1 text-brown-light">
                  {category ? 'Try another category, or see all posts.' : 'In the meantime, here are the newest places on iléSure.'}
                </p>
                {category && (
                  <button type="button" onClick={() => chooseCategory(null)} className={`mt-5 px-6 min-h-[44px] rounded-pill bg-mustard text-white font-bold ${focusRing}`}>
                    See all posts
                  </button>
                )}
              </div>
            )}

            {state === 'ready' && posts.length > 0 && (
              <div className="space-y-8">
                {showFeatured && <FeaturedPost post={featured} />}
                {gridPosts.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {gridPosts.map((p) => <PostCard key={p.id} post={p} />)}
                  </div>
                )}
                {page < pages && (
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={loadMore}
                      disabled={loadingMore}
                      className={`px-8 min-h-[48px] rounded-pill border-2 border-brown text-brown font-bold hover:bg-brown hover:text-white transition-colors disabled:opacity-60 ${focusRing}`}
                    >
                      {loadingMore ? 'Loading…' : 'Show more posts'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <NewListingsStrip listings={listings} />
        </div>
      </main>

      <Footer />
    </motion.div>
  );
}
