import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { JobSearchIcon, ArrowRight01Icon, Mail01Icon, Alert02Icon } from '@hugeicons/react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { ContentPageHeader } from '../components/sections/ContentPageHeader';
import { useSEO } from '../hooks/useSEO';
import { fetchJobs } from '../api/site';
import { JobChips } from '../components/sections/JobChips';
import { GENERAL_CAREERS_EMAIL, mailtoLink, type JobOpening } from '../lib/siteContent';

const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] as const },
};

const focusRing = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-mustard focus-visible:ring-offset-2 focus-visible:ring-offset-cream';

type State = { stage: 'loading' } | { stage: 'failed' } | { stage: 'ready'; jobs: JobOpening[] };

export function CareersPage() {
  const [state, setState] = useState<State>({ stage: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useSEO({
    title: 'Careers',
    description: 'Join the team building safer, simpler student housing in Nigeria. See open roles at iléSure.',
    canonical: '/careers',
  });

  useEffect(() => {
    const controller = new AbortController();
    fetchJobs(controller.signal).then((jobs) => {
      if (controller.signal.aborted) return;
      setState(jobs ? { stage: 'ready', jobs } : { stage: 'failed' });
    });
    return () => controller.abort();
  }, [attempt]);

  return (
    <motion.div {...pageTransition} className="min-h-screen flex flex-col bg-cream text-brown relative">
      <Navbar />

      <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-32 sm:pt-40 pb-24 relative z-10">
        <div className="max-w-4xl mx-auto">
          <ContentPageHeader
            eyebrow="Careers"
            icon={<JobSearchIcon size={14} />}
            title="Join the iléSure Team"
            subtext="Help us make finding a safe, fairly priced home simple for every student in Nigeria."
          />

          <section aria-labelledby="open-roles" className="mt-14" aria-live="polite" aria-busy={state.stage === 'loading'}>
            <h2 id="open-roles" className="text-2xl font-extrabold text-brown mb-5">Open roles</h2>

            {state.stage === 'loading' && (
              <div className="space-y-4" aria-hidden="true">
                {[0, 1].map((i) => <div key={i} className="h-36 rounded-clay bg-cream-200 animate-pulse" />)}
              </div>
            )}

            {state.stage === 'failed' && (
              <div className="clay-card p-10 text-center">
                <Alert02Icon size={32} className="text-mustard mx-auto" />
                <h3 className="mt-3 text-xl font-bold text-brown">We could not load the open roles</h3>
                <p className="mt-1 text-brown-light">Please check your connection and try again.</p>
                <button type="button" onClick={() => { setState({ stage: 'loading' }); setAttempt((n) => n + 1); }} className={`mt-5 px-6 min-h-[44px] rounded-pill bg-mustard text-white font-bold ${focusRing}`}>
                  Try again
                </button>
              </div>
            )}

            {state.stage === 'ready' && state.jobs.length === 0 && (
              <div className="clay-card p-10 text-center">
                <h3 className="text-xl font-bold text-brown">No open roles right now</h3>
                <p className="mt-2 text-brown-light max-w-md mx-auto">
                  We're a small team and hire as we grow. If you'd like to be considered for future roles, send us a note about yourself.
                </p>
              </div>
            )}

            {state.stage === 'ready' && state.jobs.length > 0 && (
              <ul className="space-y-4">
                {state.jobs.map((job) => (
                  <li key={job.id}>
                    <Link to={`/careers/${job.id}`} className={`group block clay-card p-6 sm:p-8 ${focusRing}`}>
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-3 min-w-0">
                          <h3 className="text-xl font-extrabold text-brown group-hover:text-brown-dark">{job.title}</h3>
                          <JobChips job={job} />
                          {job.summary && <p className="text-brown-light leading-relaxed">{job.summary}</p>}
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-brown whitespace-nowrap">
                          View role <ArrowRight01Icon size={16} className="transition-transform group-hover:translate-x-1" />
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <aside className="mt-14 clay-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-lg font-extrabold text-brown">Don't see a role that fits?</p>
              <p className="text-brown-light">Tell us what you're great at. We read every message.</p>
            </div>
            <a href={mailtoLink(GENERAL_CAREERS_EMAIL, 'Working at iléSure')} className={`inline-flex items-center justify-center gap-2 px-6 min-h-[48px] rounded-pill border-2 border-brown text-brown font-bold hover:bg-brown hover:text-white transition-colors ${focusRing}`}>
              <Mail01Icon size={18} /> Get in touch
            </a>
          </aside>
        </div>
      </main>

      <Footer />
    </motion.div>
  );
}
