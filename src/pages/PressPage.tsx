import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { NewsIcon, Mail01Icon, Download01Icon, Copy01Icon, Tick02Icon, ArrowUpRight01Icon, Alert02Icon } from '@hugeicons/react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { ContentPageHeader } from '../components/sections/ContentPageHeader';
import { useSEO } from '../hooks/useSEO';
import { fetchPress } from '../api/site';
import { formatLongDate, mailtoLink, type PressItem, type PressKit } from '../lib/siteContent';

const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] as const },
};

const focusRing = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-mustard focus-visible:ring-offset-2 focus-visible:ring-offset-cream';

/** Used when the press kit has no contact yet, so a journalist always has somewhere to write. */
const FALLBACK_PRESS_EMAIL = 'ilesuresupport@gmail.com';

type State = { stage: 'loading' } | { stage: 'failed' } | { stage: 'ready'; items: PressItem[]; kit: PressKit };

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the text is on screen to select by hand.
    }
  };
  return (
    <button type="button" onClick={copy} className={`inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-pill border border-cream-200 bg-white text-sm font-bold text-brown hover:border-mustard ${focusRing}`}>
      {copied ? <Tick02Icon size={16} className="text-green-700" /> : <Copy01Icon size={16} />}
      <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
    </button>
  );
}

function CoverageItem({ item }: { item: PressItem }) {
  const date = formatLongDate(item.date);
  const body = (
    <>
      <div className="flex items-start gap-4">
        {item.logoUrl && (
          <img src={item.logoUrl} alt="" loading="lazy" className="w-12 h-12 rounded-clay-sm object-contain bg-white border border-cream-200 shrink-0" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-black uppercase tracking-wider text-mustard-700">
            {item.type === 'release' ? 'Press release' : item.outlet}
            {date && <span className="font-semibold normal-case tracking-normal text-brown-light"> · {date}</span>}
          </p>
          <h3 className="mt-1.5 text-lg font-extrabold text-brown leading-snug">
            {item.title}
            {item.url && <ArrowUpRight01Icon size={16} className="inline ml-1 align-baseline text-brown-light" aria-hidden="true" />}
          </h3>
          {item.summary && <p className="mt-2 text-sm text-brown-light leading-relaxed">{item.summary}</p>}
        </div>
      </div>
    </>
  );
  return item.url ? (
    <a href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`${item.title} (opens in a new tab)`} className={`block clay-card p-6 ${focusRing}`}>{body}</a>
  ) : (
    <div className="clay-card p-6">{body}</div>
  );
}

export function PressPage() {
  const [state, setState] = useState<State>({ stage: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useSEO({
    title: 'Press & Media',
    description: 'News about iléSure, press releases, and our press kit with logos and a company description.',
    canonical: '/press',
  });

  useEffect(() => {
    const controller = new AbortController();
    fetchPress(controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      setState(result ? { stage: 'ready', items: result.items, kit: result.pressKit } : { stage: 'failed' });
    });
    return () => controller.abort();
  }, [attempt]);

  const kit = state.stage === 'ready' ? state.kit : null;
  const contactEmail = kit?.contactEmail || FALLBACK_PRESS_EMAIL;

  return (
    <motion.div {...pageTransition} className="min-h-screen flex flex-col bg-cream text-brown relative">
      <Navbar />

      <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-32 sm:pt-40 pb-24 relative z-10">
        <div className="max-w-6xl mx-auto">
          <ContentPageHeader
            eyebrow="Press & Media"
            icon={<NewsIcon size={14} />}
            title="iléSure in the News"
            subtext="Press releases, coverage, and everything you need to write about us."
          >
            <a href={mailtoLink(contactEmail, 'Press enquiry')} className={`inline-flex items-center gap-2 px-6 min-h-[48px] rounded-pill bg-brown text-white font-bold hover:bg-brown-dark ${focusRing}`}>
              <Mail01Icon size={18} /> Contact our press team
            </a>
          </ContentPageHeader>

          <div className="mt-14" aria-live="polite" aria-busy={state.stage === 'loading'}>
            {state.stage === 'loading' && (
              <div className="grid lg:grid-cols-3 gap-8" aria-hidden="true">
                <div className="lg:col-span-2 space-y-4">{[0, 1, 2].map((i) => <div key={i} className="h-32 rounded-clay bg-cream-200 animate-pulse" />)}</div>
                <div className="h-72 rounded-clay bg-cream-200 animate-pulse" />
              </div>
            )}

            {state.stage === 'failed' && (
              <div className="clay-card p-10 text-center max-w-lg mx-auto">
                <Alert02Icon size={32} className="text-mustard mx-auto" />
                <h2 className="mt-3 text-xl font-bold text-brown">We could not load this page</h2>
                <p className="mt-1 text-brown-light">
                  Please try again. For press enquiries you can also email{' '}
                  <a href={mailtoLink(FALLBACK_PRESS_EMAIL, 'Press enquiry')} className="font-bold underline decoration-mustard">{FALLBACK_PRESS_EMAIL}</a>.
                </p>
                <button type="button" onClick={() => { setState({ stage: 'loading' }); setAttempt((n) => n + 1); }} className={`mt-5 px-6 min-h-[44px] rounded-pill bg-mustard text-white font-bold ${focusRing}`}>
                  Try again
                </button>
              </div>
            )}

            {state.stage === 'ready' && kit && (
              <div className="grid lg:grid-cols-3 gap-8 items-start">
                <section aria-labelledby="coverage" className="lg:col-span-2">
                  <h2 id="coverage" className="text-2xl font-extrabold text-brown mb-5">Coverage &amp; releases</h2>
                  {state.items.length === 0 ? (
                    <div className="clay-card p-8 text-center">
                      <p className="font-bold text-brown">Nothing to show yet.</p>
                      <p className="mt-1 text-brown-light">Writing about student housing in Nigeria? We'd love to help with data, interviews and stories.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {state.items.map((item) => <CoverageItem key={item.id} item={item} />)}
                    </div>
                  )}
                </section>

                <aside aria-labelledby="press-kit" className="clay-card p-6 sm:p-8 space-y-6 lg:sticky lg:top-28">
                  <h2 id="press-kit" className="text-2xl font-extrabold text-brown">Press kit</h2>

                  {kit.logoUrl && (
                    <img src={kit.logoUrl} alt="iléSure logo" className="w-full max-h-32 object-contain rounded-clay-sm bg-cream p-4" />
                  )}

                  {kit.boilerplate && (
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <h3 className="text-sm font-black uppercase tracking-wider text-brown-light">About iléSure</h3>
                        <CopyButton text={kit.boilerplate} />
                      </div>
                      <p className="text-sm text-brown leading-relaxed whitespace-pre-line">{kit.boilerplate}</p>
                    </div>
                  )}

                  {(kit.logoPackUrl || kit.brandSheetUrl) && (
                    <ul className="space-y-2">
                      {kit.logoPackUrl && (
                        <li>
                          <a href={kit.logoPackUrl} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 px-4 min-h-[48px] rounded-clay-sm bg-cream border border-cream-200 font-bold text-brown hover:border-mustard ${focusRing}`}>
                            <Download01Icon size={18} /> Logo pack
                          </a>
                        </li>
                      )}
                      {kit.brandSheetUrl && (
                        <li>
                          <a href={kit.brandSheetUrl} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 px-4 min-h-[48px] rounded-clay-sm bg-cream border border-cream-200 font-bold text-brown hover:border-mustard ${focusRing}`}>
                            <Download01Icon size={18} /> Brand guidelines
                          </a>
                        </li>
                      )}
                    </ul>
                  )}

                  <div className="pt-5 border-t border-cream-200">
                    <h3 className="text-sm font-black uppercase tracking-wider text-brown-light">Press contact</h3>
                    {kit.contactName && <p className="mt-1.5 font-bold text-brown">{kit.contactName}</p>}
                    <a href={mailtoLink(contactEmail, 'Press enquiry')} className="mt-1 inline-block font-semibold text-brown underline decoration-mustard decoration-2 underline-offset-2 break-all">
                      {contactEmail}
                    </a>
                  </div>
                </aside>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </motion.div>
  );
}
