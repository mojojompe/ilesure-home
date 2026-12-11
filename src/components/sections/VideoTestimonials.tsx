import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { PlayIcon, Cancel01Icon } from '@hugeicons/react';
import { ScrollReveal } from '../ui/ScrollReveal';
import { fetchVideoStories } from '../../api/site';
import { useSiteContent } from '../../hooks/useSiteContent';
import { formatDuration, initialsOf, type SiteVideoStory } from '../../lib/siteContent';

/** Shown behind every thumbnail, and on its own when a story has no image or it fails to load. */
const THUMBNAIL_GRADIENTS = [
  'linear-gradient(135deg, #FAF1CC 0%, #F5C842 40%, #C9962A 100%)',
  'linear-gradient(135deg, #F2E8DF 0%, #DEBEBF 40%, #A0714F 100%)',
  'linear-gradient(135deg, #271608 0%, #5C3317 50%, #C9962A 100%)',
];

/**
 * Placeholders shown until video stories are added in the admin console (Website >
 * Testimonials > Video stories). They have no video, so they are not clickable and keep
 * their "Coming Soon" label.
 */
const PLACEHOLDER_STORIES = [
  { name: 'Tolu Akinlade', role: 'Year 3, LCU', teaser: 'How I found my dream apartment in 3 days using iléSure.' },
  { name: 'Blessing Nwosu', role: 'Year 1, UI', teaser: 'As a fresher, I was scared. iléSure made it simple and safe.' },
  { name: 'Ahmed Sule', role: 'Year 4, Poly Ibadan', teaser: 'My roommate became my best friend, thanks to iléSure matching.' },
];

const cardClass = 'block w-full text-left bg-white rounded-clay overflow-hidden shadow-clay border border-cream-200';
const focusClass = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-mustard focus-visible:ring-offset-2 focus-visible:ring-offset-cream';

// The card is a link or a button, so its content is built from spans: only phrasing content
// is valid inside either.

function Thumbnail({ story, index, badge }: { story?: SiteVideoStory; index: number; badge?: string }) {
  const [failed, setFailed] = useState(false);
  const duration = story?.durationSeconds ? formatDuration(story.durationSeconds) : '';
  return (
    <span
      className="relative h-48 flex items-center justify-center overflow-hidden"
      style={{ background: THUMBNAIL_GRADIENTS[index % THUMBNAIL_GRADIENTS.length] }}
    >
      {story?.thumbnailUrl && !failed && (
        <img
          src={story.thumbnailUrl}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      {duration && (
        <span className="absolute top-3 right-3 bg-black/50 text-white text-[10px] font-bold px-2 py-1 rounded-sm backdrop-blur-sm">
          {duration}
        </span>
      )}

      <span className="relative w-14 h-14 rounded-full bg-white/90 flex items-center justify-center shadow-float-mustard transition-transform duration-200 group-hover:scale-110 group-active:scale-95">
        <PlayIcon size={22} className="text-mustard fill-mustard ml-1" />
      </span>

      {badge && (
        <span className="absolute bottom-3 left-3 bg-mustard/90 text-white text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-pill">
          {badge}
        </span>
      )}
    </span>
  );
}

function CardBody({ headerText, name, place }: { headerText: string; name: string; place: string }) {
  return (
    <span className="p-5 flex flex-col gap-3">
      <span className="block font-semibold text-brown text-sm leading-snug">
        "{headerText}"
      </span>
      <span className="flex items-center gap-2.5 pt-2 border-t border-cream-100">
        <span className="w-8 h-8 rounded-full bg-gradient-to-br from-mustard to-brown flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
          {initialsOf(name)}
        </span>
        <span className="min-w-0">
          <span className="block font-bold text-brown text-xs">{name}</span>
          {place && <span className="block text-[11px] text-brown-light">{place}</span>}
        </span>
      </span>
    </span>
  );
}

/** An uploaded video, played on the page. Closes on Escape, on the close button and on the backdrop. */
function VideoLightbox({ story, onClose }: { story: SiteVideoStory; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab') return;
      // Keep Tab inside the dialog: from the last control it returns to the first.
      const controls = Array.from(panelRef.current?.querySelectorAll<HTMLElement>('button, a[href], video[controls]') ?? []);
      if (controls.length === 0) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      const inside = controls.includes(document.activeElement as HTMLElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !inside)) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Video: ${story.headerText}`}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-brown-900/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div ref={panelRef} className="relative w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close video"
          className="absolute -top-14 right-0 w-11 h-11 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-mustard"
        >
          <Cancel01Icon size={18} strokeWidth={2.5} />
        </button>

        <div className="rounded-clay overflow-hidden bg-black shadow-clay">
          {failed ? (
            <p className="p-10 text-center text-sm text-cream">
              This video could not be played here.{' '}
              <a href={story.videoUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-mustard underline">
                Open it in a new tab
              </a>
            </p>
          ) : (
            <video
              src={story.videoUrl}
              poster={story.thumbnailUrl || undefined}
              controls
              autoPlay
              playsInline
              preload="metadata"
              tabIndex={0}
              onError={() => setFailed(true)}
              className="w-full max-h-[75vh] bg-black"
            />
          )}
        </div>

        <p className="mt-3 text-sm text-cream">
          <span className="font-bold">{story.name}</span>
          {story.location && <span className="text-cream/80"> · {story.location}</span>}
        </p>
      </div>
    </div>,
    document.body,
  );
}

/** One, two or many stories: the row stays centred instead of leaving empty columns. */
function gridClass(count: number): string {
  if (count === 1) return 'grid grid-cols-1 gap-6 max-w-sm mx-auto';
  if (count === 2) return 'grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto';
  return 'grid grid-cols-1 md:grid-cols-3 gap-6';
}

export function VideoTestimonials() {
  const live = useSiteContent('videos', fetchVideoStories);
  const stories = live && live.length > 0 ? live : null;
  const [playing, setPlaying] = useState<SiteVideoStory | null>(null);
  const closePlayer = useCallback(() => setPlaying(null), []);

  return (
    <section className="py-24 bg-cream relative overflow-hidden">
      <div className="absolute top-0 right-0 w-80 h-80 bg-mustard/8 rounded-full blur-[100px] pointer-events-none translate-x-1/3 -translate-y-1/3" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-brown/5 rounded-full blur-[80px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <ScrollReveal>
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-pill bg-mustard-50 border border-mustard-200 text-mustard text-xs font-bold uppercase tracking-widest">
              <PlayIcon size={11} className="fill-mustard" />
              Watch Their Stories
            </span>
            <h2 className="mt-4 text-4xl font-extrabold text-brown">
              Real students, <span className="text-gradient-mustard">Real Homes</span>
            </h2>
            <p className="mt-3 text-brown-light max-w-lg mx-auto">
              Hear directly from students who found their sure home through iléSure.
            </p>
          </div>
        </ScrollReveal>

        {stories ? (
          <div className={gridClass(stories.length)}>
            {stories.map((v, i) => (
              <ScrollReveal key={v.id} delay={Math.min(i, 5) * 0.1}>
                {v.sourceType === 'upload' ? (
                  <motion.button
                    type="button"
                    onClick={() => setPlaying(v)}
                    whileHover={{ y: -6, scale: 1.02 }}
                    aria-label={`Play the video “${v.headerText}” from ${v.name}`}
                    className={`${cardClass} ${focusClass} cursor-pointer group`}
                  >
                    <Thumbnail story={v} index={i} />
                    <CardBody headerText={v.headerText} name={v.name} place={v.location} />
                  </motion.button>
                ) : (
                  <motion.a
                    href={v.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ y: -6, scale: 1.02 }}
                    aria-label={`Watch “${v.headerText}” from ${v.name} (opens in a new tab)`}
                    className={`${cardClass} ${focusClass} cursor-pointer group`}
                  >
                    <Thumbnail story={v} index={i} />
                    <CardBody headerText={v.headerText} name={v.name} place={v.location} />
                  </motion.a>
                )}
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <div className={gridClass(PLACEHOLDER_STORIES.length)}>
            {PLACEHOLDER_STORIES.map((v, i) => (
              <ScrollReveal key={v.name} delay={i * 0.1}>
                <div className={`${cardClass} group`}>
                  <Thumbnail index={i} badge="Coming Soon" />
                  <CardBody headerText={v.teaser} name={v.name} place={v.role} />
                </div>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>

      {playing && <VideoLightbox story={playing} onClose={closePlayer} />}
    </section>
  );
}
