import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft01Icon, ArrowUpRight01Icon, Mail01Icon, Alert02Icon } from '@hugeicons/react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { MarkdownContent } from '../components/ui/Markdown';
import { useSEO } from '../hooks/useSEO';
import { fetchJob } from '../api/site';
import { JobChips } from '../components/sections/JobChips';
import { formatLongDate, GENERAL_CAREERS_EMAIL, mailtoLink, type JobOpening } from '../lib/siteContent';

const focusRing = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-mustard focus-visible:ring-offset-2 focus-visible:ring-offset-cream';

type State = { stage: 'loading' } | { stage: 'missing' } | { stage: 'failed' } | { stage: 'ready'; job: JobOpening };

/** The way to apply the lister chose: their link, or an email with the role in the subject. */
function ApplyButton({ job }: { job: JobOpening }) {
  const cls = `inline-flex items-center justify-center gap-2 px-8 min-h-[52px] rounded-pill bg-brown text-white font-bold hover:bg-brown-dark shadow-clay ${focusRing}`;
  if (job.applyUrl) {
    return (
      <a href={job.applyUrl} target="_blank" rel="noopener noreferrer" className={cls}>
        Apply for this role <ArrowUpRight01Icon size={18} />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    );
  }
  return (
    <a href={mailtoLink(job.applyEmail || GENERAL_CAREERS_EMAIL, `Application: ${job.title}`)} className={cls}>
      <Mail01Icon size={18} /> Apply by email
    </a>
  );
}

/** /careers/:id, one open role. */
export function CareerDetailPage() {
  const { id = '' } = useParams();
  const [state, setState] = useState<State>({ stage: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchJob(id, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      if (result === 'missing') setState({ stage: 'missing' });
      else if (!result) setState({ stage: 'failed' });
      else setState({ stage: 'ready', job: result });
    });
    return () => controller.abort();
  }, [id, attempt]);

  const job = state.stage === 'ready' ? state.job : null;

  useSEO({
    title: job ? `${job.title}: Careers` : 'Careers',
    description: job?.summary || 'An open role at iléSure.',
    canonical: `/careers/${id}`,
  });

  const closes = job?.closingDate ? formatLongDate(job.closingDate) : '';

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen flex flex-col bg-cream text-brown">
      <Navbar />

      <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-24">
        <div className="max-w-3xl mx-auto">
          <Link to="/careers" className={`inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-brown-light hover:text-brown rounded-pill ${focusRing}`}>
            <ArrowLeft01Icon size={16} /> All open roles
          </Link>

          {state.stage === 'loading' && (
            <div className="mt-6 space-y-4" role="status" aria-label="Loading the role">
              <div className="h-10 w-2/3 rounded bg-cream-200 animate-pulse" />
              <div className="h-48 rounded-clay bg-cream-200 animate-pulse" />
            </div>
          )}

          {(state.stage === 'missing' || state.stage === 'failed') && (
            <div className="mt-6 clay-card p-10 text-center">
              <Alert02Icon size={32} className="text-mustard mx-auto" />
              <h1 className="mt-3 text-2xl font-extrabold text-brown">
                {state.stage === 'missing' ? 'This role is no longer open' : 'We could not load this role'}
              </h1>
              <p className="mt-2 text-brown-light">
                {state.stage === 'missing' ? 'It may have been filled or closed. See what else is open.' : 'Please check your connection and try again.'}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {state.stage === 'failed' && (
                  <button type="button" onClick={() => { setState({ stage: 'loading' }); setAttempt((n) => n + 1); }} className={`px-6 min-h-[44px] rounded-pill bg-mustard text-white font-bold ${focusRing}`}>
                    Try again
                  </button>
                )}
                <Link to="/careers" className={`inline-flex items-center px-6 min-h-[44px] rounded-pill border-2 border-brown text-brown font-bold ${focusRing}`}>
                  See open roles
                </Link>
              </div>
            </div>
          )}

          {job && (
            <article className="mt-4">
              <header className="space-y-4">
                <h1 className="text-3xl sm:text-5xl font-black text-brown tracking-tight leading-tight">{job.title}</h1>
                <JobChips job={job} />
                {job.summary && <p className="text-lg text-brown-light leading-relaxed">{job.summary}</p>}
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <ApplyButton job={job} />
                  {closes && <p className="text-sm font-semibold text-brown-light">Applications close {closes}</p>}
                </div>
              </header>

              {job.description.trim() && (
                <div className="mt-10 clay-card p-6 sm:p-10">
                  <MarkdownContent source={job.description} />
                </div>
              )}

              <div className="mt-10 text-center">
                <ApplyButton job={job} />
              </div>
            </article>
          )}
        </div>
      </main>

      <Footer />
    </motion.div>
  );
}
