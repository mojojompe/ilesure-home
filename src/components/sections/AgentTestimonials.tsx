import { motion } from 'framer-motion';
import { QuoteDownIcon, StarIcon } from '@hugeicons/react';
import { ScrollReveal } from '../ui/ScrollReveal';
import { fetchAgentStories } from '../../api/site';
import { useSiteContent } from '../../hooks/useSiteContent';
import { agentByline, initialsOf, type SiteTestimonial } from '../../lib/siteContent';

/**
 * Shown until agent stories are added in the admin console (Website > Testimonials > Agent
 * stories). Once there is at least one, only the admin's stories are shown.
 */
const FALLBACK_STORIES: SiteTestimonial[] = [
  {
    id: 'fallback-1', kind: 'agent', fullName: 'Kunle Adeyemi', occupation: 'Property Agent', company: 'KA Realty, Nigeria',
    message:
      "Since listing on iléSure, my inquiry volume tripled. students find me, they're already verified, and the whole process is so much smoother. No more chasing unserious clients.",
    rating: 5, resultStat: '3x more inquiries', location: '', department: '', schoolYear: '', featured: false,
  },
  {
    id: 'fallback-2', kind: 'agent', fullName: 'Priscilla Okonkwo', occupation: 'Estate Manager', company: 'Prestige Properties Ltd',
    message:
      "The analytics dashboard is a game changer. I can see exactly which listings are getting views and which aren't, so I know where to focus. My conversion rate went from 20% to nearly 60%.",
    rating: 5, resultStat: '60% conversion rate', location: '', department: '', schoolYear: '', featured: false,
  },
  {
    id: 'fallback-3', kind: 'agent', fullName: 'Remi Ojo', occupation: 'Independent Landlord', company: 'Private Landlord · Toll Gate',
    message:
      "I was sceptical at first, but the KYC process gave my tenants confidence too. They trust my listing more because I'm verified. Both sides win, and I've had zero payment issues.",
    rating: 5, resultStat: 'Zero payment disputes', location: '', department: '', schoolYear: '', featured: false,
  },
];

/** The card accents, in rotation. The same three the section has always used. */
const ACCENTS = ['#C9962A', '#5C3317', '#C9962A'];

/** One, two or many stories: the row stays centred instead of leaving empty columns. */
function gridClass(count: number): string {
  if (count === 1) return 'grid grid-cols-1 gap-6 max-w-md mx-auto';
  if (count === 2) return 'grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto';
  return 'grid grid-cols-1 md:grid-cols-3 gap-6';
}

export function AgentTestimonials() {
  const live = useSiteContent('reviews:agent', fetchAgentStories);
  const stories = live && live.length > 0 ? live : FALLBACK_STORIES;

  return (
    <section className="py-24 bg-cream relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-mustard/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <ScrollReveal>
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-pill bg-mustard-50 border border-mustard-200 text-mustard text-xs font-bold uppercase tracking-widest">
              <QuoteDownIcon size={12} />
              Agent Stories
            </span>
            <h2 className="mt-4 text-4xl font-extrabold text-brown">
              Agents <span className="text-gradient-mustard">Love iléSure</span>
            </h2>
            <p className="mt-3 text-brown-light max-w-lg mx-auto">
              Real results from real property professionals across Nigeria.
            </p>
          </div>
        </ScrollReveal>

        <div className={gridClass(stories.length)}>
          {stories.map((testimonial, i) => {
            const color = ACCENTS[i % ACCENTS.length];
            const byline = agentByline(testimonial);
            return (
            <ScrollReveal key={testimonial.id} delay={Math.min(i, 5) * 0.12}>
              <motion.div
                whileHover={{ y: -6, scale: 1.01 }}
                className="bg-white rounded-clay p-7 shadow-clay border border-cream-200 flex flex-col gap-5 h-full"
              >
                {/* QuoteDownIcon icon */}
                <div
                  className="w-10 h-10 rounded-clay-sm flex items-center justify-center"
                  style={{ background: `${color}15` }}
                >
                  <QuoteDownIcon size={18} style={{ color: color }} />
                </div>

                {/* Stars */}
                <div className="flex gap-0.5" role="img" aria-label={`${testimonial.rating} out of 5 stars`}>
                  {[...Array(testimonial.rating)].map((_, si) => (
                    <StarIcon key={si} size={14} className="text-mustard fill-mustard" />
                  ))}
                </div>

                {/* Content */}
                <p className="text-brown-light text-sm leading-relaxed flex-grow">
                  "{testimonial.message}"
                </p>

                {/* Stat highlight */}
                {testimonial.resultStat && (
                  <div
                    className="px-4 py-2.5 rounded-clay-sm"
                    style={{ background: `${color}10`, border: `1px solid ${color}20` }}
                  >
                    <p className="text-xs font-bold uppercase tracking-widest" style={{ color }}>
                      Result
                    </p>
                    <p className="font-extrabold text-brown mt-0.5">{testimonial.resultStat}</p>
                  </div>
                )}

                {/* Author */}
                <div className="flex items-center gap-3 pt-3 border-t border-cream-100">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                    style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)` }}
                  >
                    {initialsOf(testimonial.fullName)}
                  </div>
                  <div>
                    <p className="font-bold text-brown text-sm">{testimonial.fullName}</p>
                    {byline && <p className="text-xs text-brown-light">{byline}</p>}
                  </div>
                </div>
              </motion.div>
            </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
