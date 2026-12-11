import { useRef, useState } from 'react';
import { motion, useMotionValue } from 'framer-motion';
import { QuoteDownIcon, StarIcon } from '@hugeicons/react';
import { SectionHeading } from '../ui/SectionHeading';
import { fetchStudentReviews } from '../../api/site';
import { useSiteContent } from '../../hooks/useSiteContent';
import { initialsOf, splitIntoColumns, studentByline, wallReviews, type SiteTestimonial } from '../../lib/siteContent';

/**
 * Shown until reviews are added in the admin console (Website > Testimonials), and used to
 * top the wall up while there are fewer than six. Live reviews always come first.
 */
const FALLBACK_REVIEWS: SiteTestimonial[] = [
  { id: 'fallback-1', kind: 'student', fullName: 'Ayomip Odu', occupation: 'Year 2 student', message: "I was skeptical about finding a safe place Anywhere, but iléSure made it so easy. Found a 2-bedroom just 5 minutes from LCU!", rating: 5, location: 'Bodija', department: '', schoolYear: '', company: '', resultStat: '', featured: false },
  { id: 'fallback-2', kind: 'student', fullName: 'Chidinma Eze', occupation: 'Year 3 student', message: "The roommate matching feature connected me with my best friend! We now share a spacious apartment near Oba Otudeko.", rating: 5, location: 'Toll Gate', department: '', schoolYear: '', company: '', resultStat: '', featured: false },
  { id: 'fallback-3', kind: 'student', fullName: 'Emmanuel Adeyemi', occupation: 'Year 1 student', message: "As a fresher, I was worried about accommodation. iléSure's verified agents gave me peace of mind. Highly recommended!", rating: 5, location: 'Agbowo', department: '', schoolYear: '', company: '', resultStat: '', featured: false },
  { id: 'fallback-4', kind: 'student', fullName: 'Funke Bakare', occupation: 'Year 4 student', message: "The transparency in pricing and location details is unmatched. No hidden fees, no surprises. Just real listings.", rating: 5, location: 'Dugbe', department: '', schoolYear: '', company: '', resultStat: '', featured: false },
  { id: 'fallback-5', kind: 'student', fullName: 'Segun Olatunji', occupation: 'Year 2 student', message: "Found my dream apartment within a week! The filters helped me narrow down exactly what I needed - budget, distance, amenities.", rating: 5, location: 'Ring Road', department: '', schoolYear: '', company: '', resultStat: '', featured: false },
  { id: 'fallback-6', kind: 'student', fullName: 'Nadia Ibrahim', occupation: 'Year 3 student', message: "The verification process gave me confidence. I knew every agent was legitimate before I even contacted them.", rating: 5, location: 'Iyaganku', department: '', schoolYear: '', company: '', resultStat: '', featured: false },
  { id: 'fallback-7', kind: 'student', fullName: 'Kunle Adebayo', occupation: 'Year 1 student', message: "Finally, a platform that understands student needs! The proximity filters saved me so much time.", rating: 5, location: 'Sabo', department: '', schoolYear: '', company: '', resultStat: '', featured: false },
  { id: 'fallback-8', kind: 'student', fullName: 'Amina Bello', occupation: 'Year 2 student', message: "The virtual tours helped me decide without visiting. Saved me time and transport costs!", rating: 5, location: 'Molete', department: '', schoolYear: '', company: '', resultStat: '', featured: false },
  { id: 'fallback-9', kind: 'student', fullName: 'Tunde Afolabi', occupation: 'Graduating student', message: "Finding a calm place for my final year was crucial. The serene environment filter worked like a charm.", rating: 4, location: 'Akala Express', department: '', schoolYear: '', company: '', resultStat: '', featured: false },
];

/** Seconds one card takes to pass, so a longer column scrolls at the same speed as a short one. */
const SECONDS_PER_CARD = { fast: 5.5, slow: 10, medium: 7.5 } as const;

function MasonryCard({ t }: { t: SiteTestimonial }) {
  const byline = studentByline(t);
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mouseX.set(((e.clientX - rect.left) / rect.width - 0.5) * 12);
    mouseY.set(((e.clientY - rect.top) / rect.height - 0.5) * -12);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); mouseX.set(0); mouseY.set(0); }}
      animate={{
        rotateY: hovered ? mouseX.get() : 0,
        rotateX: hovered ? mouseY.get() : 0,
        scale: hovered ? 1.02 : 1,
      }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      style={{ perspective: '800px', transformStyle: 'preserve-3d' }}
      className="mb-6 w-full"
    >
      <div className="bg-white rounded-clay p-6 shadow-clay border border-cream-200 relative overflow-hidden spotlight-card h-full flex flex-col">
        <div className="absolute -top-3 -left-2 w-10 h-10 rounded-clay-sm bg-mustard-50 flex items-center justify-center">
          <QuoteDownIcon size={18} className="text-mustard" />
        </div>

        <div className="flex gap-1 mb-4 mt-2 justify-end" role="img" aria-label={`${t.rating} out of 5 stars`}>
          {[...Array(5)].map((_, i) => (
            <StarIcon key={i} size={14} className={i < t.rating ? 'text-mustard fill-mustard' : 'text-cream-300 fill-cream-300'} />
          ))}
        </div>

        <p className="text-brown text-sm leading-relaxed mb-6 flex-grow">
          "{t.message}"
        </p>

        <div className="flex items-center gap-3 pt-4 border-t border-cream-100 mt-auto">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-mustard to-brown flex items-center justify-center text-white font-bold text-sm relative z-10">
              {initialsOf(t.fullName)}
            </div>
            {/* Animating pulse behind avatar on hover */}
            <motion.div
              className="absolute inset-0 rounded-full bg-mustard"
              initial={{ scale: 1, opacity: 0 }}
              animate={hovered ? { scale: [1, 1.4], opacity: [0.4, 0] } : { scale: 1, opacity: 0 }}
              transition={{ duration: 1, repeat: Infinity }}
            />
          </div>
          <div>
            <p className="font-bold text-brown text-sm">{t.fullName}</p>
            {byline && <p className="text-[11px] text-brown-light">{byline}</p>}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function SocialProofWall() {
  const live = useSiteContent('reviews:student', fetchStudentReviews);
  const [col1, col2, col3] = splitIntoColumns(wallReviews(live, FALLBACK_REVIEWS), 3);
  // Each column is rendered twice so the upward scroll loops without a jump.
  const duration = (cards: number, pace: number) => ({ animationDuration: `${Math.max(cards, 2) * pace}s` });

  return (
    <section id="social-proof" className="py-24 bg-cream relative overflow-hidden h-[800px]">
      {/* Fade masks for top/bottom of the wall */}
      <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-cream to-transparent z-20 pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-cream to-transparent z-20 pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-30 mb-8 pointer-events-auto flex flex-col md:flex-row items-center justify-between">
        <SectionHeading
          eyebrow='Loved by students'
          title="Don't just take our word for it"
          align="left"
        />
        
        {/* Render the illustration from the old Testimonials section */}
        {/* <img
          src="/illustrations/testimonials.png"
          alt="Testimonial Speech Bubble"
          className="w-48 h-auto  pointer-events-none mt-8 md:mt-0 opacity-80"
          style={{ mixBlendMode: 'multiply' }}
        /> */}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 h-[1200px]">

          {/* Col 1 - Fast */}
          <div className="flex flex-col gap-6 anim-scroll-up-fast" style={duration(col1.length, SECONDS_PER_CARD.fast)}>
            {[...col1, ...col1].map((t, i) => <MasonryCard key={`c1-${i}-${t.id}`} t={t} />)}
          </div>

          {/* Col 2 - Slow (Offset starting position) */}
          <div className="flex flex-col gap-6 anim-scroll-up-slow hidden md:flex pt-12" style={duration(col2.length, SECONDS_PER_CARD.slow)}>
            {[...col2, ...col2].map((t, i) => <MasonryCard key={`c2-${i}-${t.id}`} t={t} />)}
          </div>

          {/* Col 3 - Med */}
          <div className="flex flex-col gap-6 anim-scroll-up hidden lg:flex" style={duration(col3.length, SECONDS_PER_CARD.medium)}>
            {[...col3, ...col3].map((t, i) => <MasonryCard key={`c3-${i}-${t.id}`} t={t} />)}
          </div>

        </div>
      </div>
    </section>
  );
}
