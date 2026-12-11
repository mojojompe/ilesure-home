import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SentIcon, StarIcon, Clock01Icon, Alert02Icon } from '@hugeicons/react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { ReviewFormFields } from '../components/sections/ReviewFormFields';
import { fetchReviewForEdit, saveEditedReview } from '../api/site';
import { reviewFormProblem, type ReviewFormValues } from '../lib/siteContent';

type Stage = 'loading' | 'ready' | 'saved' | 'expired' | 'unavailable';

const cardClass = 'bg-white rounded-clay-lg p-8 sm:p-10 shadow-clay border border-cream-200';
const primaryLink = 'inline-flex items-center justify-center px-8 py-4 text-base font-bold text-white transition-all bg-mustard rounded-full hover:bg-mustard-dark shadow-float-mustard';

/** A centred message with an icon: the page's loading, expired, failed and saved states. */
function Notice({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className={`${cardClass} text-center flex flex-col items-center gap-4`}>
      <div className="w-16 h-16 rounded-full bg-mustard-50 flex items-center justify-center">{icon}</div>
      <h1 className="text-2xl font-extrabold text-brown">{title}</h1>
      {children}
    </div>
  );
}

/**
 * /reviews/edit/:token — where the "A small change to your review" email leads. The visitor
 * sees what the team asked for, corrects the review and sends it back for approval. The link
 * is private, works once and expires after 14 days.
 */
export function ReviewEditPage() {
  const { token = '' } = useParams();
  const [stage, setStage] = useState<Stage>('loading');
  const [attempt, setAttempt] = useState(0);
  const [form, setForm] = useState<ReviewFormValues | null>(null);
  const [adminNote, setAdminNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // A private link must not be indexed. The site-wide tag is put back on the way out.
  useEffect(() => {
    document.title = 'Update your review | iléSure';
    const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const previous = robots?.content;
    if (robots) robots.content = 'noindex, nofollow';
    return () => { if (robots && previous !== undefined) robots.content = previous; };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchReviewForEdit(token, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      if (result.ok) {
        setForm(result.review.form);
        setAdminNote(result.review.adminNote);
        setStage('ready');
      } else {
        setStage(result.reason === 'expired' ? 'expired' : 'unavailable');
      }
    });
    return () => controller.abort();
  }, [token, attempt]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form || saving) return;
    const problem = reviewFormProblem(form, false);
    if (problem) { setError(problem); return; }
    setSaving(true);
    setError(null);
    const result = await saveEditedReview(token, form);
    setSaving(false);
    if (result.ok) setStage('saved');
    else if (result.reason === 'expired') setStage('expired');
    else setError(result.message);
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream font-sans">
      <Navbar />

      <main className="flex-1 px-4 sm:px-6 pt-32 pb-20">
        <motion.div
          className="max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {stage === 'loading' && (
            <div className={`${cardClass} text-center text-brown-light`} role="status">Opening your review…</div>
          )}

          {stage === 'expired' && (
            <Notice icon={<Clock01Icon size={30} className="text-mustard" />} title="This link is no longer active">
              <p className="text-brown-light max-w-md">
                It has expired or has already been used. If you sent your changes, they are with our
                team and there is nothing more to do. Otherwise you are welcome to write a new review.
              </p>
              <Link to="/reviews#submit-review" className={primaryLink}>Write a new review</Link>
            </Notice>
          )}

          {stage === 'unavailable' && (
            <Notice icon={<Alert02Icon size={30} className="text-mustard" />} title="We could not open your review">
              <p className="text-brown-light max-w-md">
                Something went wrong on our side or with your connection. Your link still works.
              </p>
              <button type="button" onClick={() => { setStage('loading'); setAttempt(n => n + 1); }} className={primaryLink}>Try again</button>
            </Notice>
          )}

          {stage === 'saved' && (
            <Notice icon={<StarIcon size={30} className="text-mustard fill-mustard" />} title="Thank you!">
              <p className="text-brown-light max-w-md" role="status">
                Your updated review is with our team. We'll email you as soon as it's approved.
              </p>
              <Link to="/reviews" className={primaryLink}>Read other reviews</Link>
            </Notice>
          )}

          {stage === 'ready' && form && (
            <>
              <div className="text-center mb-8">
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-pill bg-mustard-50 border border-mustard-200 text-mustard text-xs font-bold uppercase tracking-widest">
                  Your Review
                </span>
                <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold text-brown">
                  One small change, <span className="text-gradient-mustard">then it's live</span>
                </h1>
                <p className="mt-3 text-brown-light max-w-md mx-auto">
                  Thank you for sharing your story. Our team asked for a change before it goes on the site.
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className={`${cardClass} flex flex-col gap-5`}>
                {adminNote && (
                  <div className="rounded-clay-sm bg-mustard-50 border border-mustard-200 px-5 py-4">
                    <p className="text-xs font-bold uppercase tracking-widest text-brown-light">What we asked for</p>
                    <p className="mt-1.5 text-sm text-brown whitespace-pre-line break-words">{adminNote}</p>
                  </div>
                )}

                <ReviewFormFields
                  idPrefix="edit-review"
                  form={form}
                  onChange={patch => setForm(f => (f ? { ...f, ...patch } : f))}
                  showEmail={false}
                />

                {error && (
                  <p role="alert" className="rounded-clay-sm bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
                )}

                <motion.button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 py-4 rounded-pill bg-mustard text-white font-bold shadow-float-mustard disabled:opacity-60"
                  whileHover={saving ? undefined : { scale: 1.03, y: -2 }}
                  whileTap={saving ? undefined : { scale: 0.97 }}
                >
                  <SentIcon size={16} strokeWidth={2.5} />
                  {saving ? 'Sending…' : 'Send My Updated Review'}
                </motion.button>
                <p className="text-xs text-brown-light text-center">This link works once. After you send, it can't be used again.</p>
              </form>
            </>
          )}
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
