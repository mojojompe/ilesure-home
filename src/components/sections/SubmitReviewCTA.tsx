import { useState } from 'react';
import { motion } from 'framer-motion';
import { SentIcon, StarIcon } from '@hugeicons/react';
import { ScrollReveal } from '../ui/ScrollReveal';
import { ReviewFormFields } from './ReviewFormFields';
import { submitReview } from '../../api/site';
import { emptyReviewForm, reviewFormProblem, type ReviewFormValues } from '../../lib/siteContent';

export function SubmitReviewCTA() {
  const [form, setForm] = useState<ReviewFormValues>(emptyReviewForm);
  // A field people never see. Form-filling bots complete it, and the server discards those.
  const [trap, setTrap] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * The review goes to the website-content queue (POST /api/v1/site/reviews), where an admin
   * approves it, sends it back for a change or declines it; the visitor is emailed at each
   * step. It used to be filed as a support ticket, which lost the rating and the university.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const problem = reviewFormProblem(form, true);
    if (problem) { setError(problem); return; }
    setSending(true);
    setError(null);
    const result = await submitReview(form, trap);
    setSending(false);
    if (result.ok) setSubmitted(true);
    else setError(result.message);
  };

  return (
    <section id="submit-review" className="py-24 bg-white relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(201,150,42,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(201,150,42,0.05) 1px, transparent 1px)`,
          backgroundSize: '44px 44px',
        }}
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <ScrollReveal>
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-pill bg-mustard-50 border border-mustard-200 text-mustard text-xs font-bold uppercase tracking-widest">
              Share Your Experience
            </span>
            <h2 className="mt-4 text-4xl font-extrabold text-brown">
              Had a Great Experience? <span className="text-gradient-mustard">Tell Us.</span>
            </h2>
            <p className="mt-3 text-brown-light max-w-md mx-auto">
              Your story helps other students find their sure home. Take 60 seconds to share.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          {submitted ? (
            <motion.div
              role="status"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-clay-lg p-12 shadow-clay border border-mustard-100 text-center flex flex-col items-center gap-4"
            >
              <div className="w-16 h-16 rounded-full bg-mustard-50 flex items-center justify-center">
                <StarIcon size={30} className="text-mustard fill-mustard" />
              </div>
              <h3 className="text-2xl font-extrabold text-brown">Thank You!</h3>
              <p className="text-brown-light max-w-sm">
                We've emailed you a copy of your review. We'll let you know as soon as it's approved. 🏠
              </p>
            </motion.div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="bg-white rounded-clay-lg p-8 sm:p-10 shadow-clay border border-cream-200 flex flex-col gap-5"
            >
              <ReviewFormFields
                idPrefix="review"
                form={form}
                onChange={patch => setForm(f => ({ ...f, ...patch }))}
                showEmail
              />

              {/* Off-screen, out of the tab order and hidden from screen readers. Not named
                  after anything a browser autofills, so a real visitor never completes it. */}
              <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                <label htmlFor="review-homepage-url">Leave this field empty</label>
                <input
                  id="review-homepage-url"
                  name="homepage_url"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={trap}
                  onChange={e => setTrap(e.target.value)}
                />
              </div>

              {error && (
                <p role="alert" className="rounded-clay-sm bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
              )}

              <motion.button
                type="submit"
                disabled={sending}
                className="flex items-center justify-center gap-2 py-4 rounded-pill bg-mustard text-white font-bold shadow-float-mustard disabled:opacity-60"
                whileHover={sending ? undefined : { scale: 1.03, y: -2 }}
                whileTap={sending ? undefined : { scale: 0.97 }}
              >
                <SentIcon size={16} strokeWidth={2.5} />
                {sending ? 'Sending…' : 'Submit My Review'}
              </motion.button>
            </form>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}
