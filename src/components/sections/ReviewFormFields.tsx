import { motion } from 'framer-motion';
import { StarIcon } from '@hugeicons/react';
import { REVIEW_MESSAGE_MAX, type ReviewFormValues } from '../../lib/siteContent';

const labelClass = 'text-xs font-bold uppercase tracking-widest text-brown-light mb-1.5 block';
const inputClass = 'w-full rounded-clay-sm border border-cream-200 px-4 py-3 text-sm text-brown bg-cream focus:outline-none focus:border-mustard transition-colors';
const optional = <span className="font-semibold normal-case tracking-normal text-brown-light"> (optional)</span>;

interface Props {
  /** Prefix for input ids, so two forms on one page never share one. */
  idPrefix: string;
  form: ReviewFormValues;
  onChange: (patch: Partial<ReviewFormValues>) => void;
  /** The edit-by-link page already knows who the visitor is, so it leaves the email out. */
  showEmail: boolean;
}

/** The fields of a review: shared by "Submit my review" and the edit-by-link page. */
export function ReviewFormFields({ idPrefix, form, onChange, showEmail }: Props) {
  const id = (name: string) => `${idPrefix}-${name}`;
  const length = form.message.trim().length;

  return (
    <>
      <div>
        <span id={id('rating-label')} className="text-xs font-bold uppercase tracking-widest text-brown-light mb-2 block">Your Rating</span>
        <div role="radiogroup" aria-labelledby={id('rating-label')} className="flex gap-0.5 -ml-2">
          {[1, 2, 3, 4, 5].map(star => (
            <motion.button
              key={star}
              type="button"
              role="radio"
              aria-checked={form.rating === star}
              aria-label={`${star} star${star === 1 ? '' : 's'}`}
              whileTap={{ scale: 0.8 }}
              onClick={() => onChange({ rating: star })}
              className="w-11 h-11 flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-mustard"
            >
              <StarIcon
                size={28}
                className={star <= form.rating ? 'text-mustard fill-mustard' : 'text-cream-300 fill-cream-300'}
              />
            </motion.button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={id('name')} className={labelClass}>Your Name</label>
          <input
            id={id('name')}
            type="text"
            required
            maxLength={120}
            autoComplete="name"
            value={form.fullName}
            onChange={e => onChange({ fullName: e.target.value })}
            placeholder='e.g. Tolu Akinlade'
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={id('university')} className={labelClass}>University</label>
          <input
            id={id('university')}
            type="text"
            required
            maxLength={120}
            value={form.location}
            onChange={e => onChange({ location: e.target.value })}
            placeholder='e.g. Lead City University'
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={id('occupation')} className={labelClass}>Level or Occupation{optional}</label>
          <input
            id={id('occupation')}
            type="text"
            maxLength={120}
            value={form.occupation}
            onChange={e => onChange({ occupation: e.target.value })}
            placeholder='e.g. Year 2 student'
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={id('department')} className={labelClass}>Department{optional}</label>
          <input
            id={id('department')}
            type="text"
            maxLength={120}
            value={form.department}
            onChange={e => onChange({ department: e.target.value })}
            placeholder='e.g. Computer Science'
            className={inputClass}
          />
        </div>
      </div>

      {/* Required so the team can reply: the review is emailed back to its writer when it is
          received, approved, sent back for a change or removed. It is never shown publicly. */}
      {showEmail && (
        <div>
          <label htmlFor={id('email')} className={labelClass}>Your Email</label>
          <input
            id={id('email')}
            type="email"
            required
            maxLength={320}
            autoComplete="email"
            value={form.email}
            onChange={e => onChange({ email: e.target.value })}
            placeholder="you@example.com"
            aria-describedby={id('email-hint')}
            className={inputClass}
          />
          <p id={id('email-hint')} className="mt-1.5 text-xs text-brown-light">
            Not shown on the site. We use it to tell you when your review is approved.
          </p>
        </div>
      )}

      <div>
        <label htmlFor={id('message')} className={labelClass}>Your Story</label>
        <textarea
          id={id('message')}
          required
          rows={4}
          maxLength={REVIEW_MESSAGE_MAX}
          value={form.message}
          onChange={e => onChange({ message: e.target.value })}
          placeholder='Tell us about your experience finding housing with iléSure...'
          aria-describedby={id('message-count')}
          className={`${inputClass} resize-none`}
        />
        <p id={id('message-count')} className="mt-1.5 text-xs text-brown-light text-right">
          {length} / {REVIEW_MESSAGE_MAX}
        </p>
      </div>
    </>
  );
}
