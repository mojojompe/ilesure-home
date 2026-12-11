import { motion, useReducedMotion } from 'framer-motion';
import { SparklesIcon } from '@hugeicons/react';
import { fetchRecentJoins } from '../../api/site';
import { useSiteContent } from '../../hooks/useSiteContent';
import { relativeTime } from '../../lib/siteContent';

/**
 * Shown when there are fewer than five real recent sign-ups to show, when the strip is
 * switched off in the admin console, or when the API cannot be reached.
 */
const FALLBACK_NOTIFICATIONS = [
  { name: 'Ayomip from Bodija', action: 'just signed up!', time: '2m ago' },
  { name: 'Chidi from Toll Gate', action: 'found a roommate', time: '5m ago' },
  { name: 'Sarah from Oba Otudeko', action: 'booked a viewing', time: '8m ago' },
  { name: 'Emmanuel from Agbowo', action: 'created an account', time: '12m ago' },
  { name: 'Nadia from Dugbe', action: 'just signed up!', time: '15m ago' },
  { name: 'Tunde from Ring Road', action: 'verified his account', time: '18m ago' },
  { name: 'Ada from Challenge', action: 'found a perfect match', time: '22m ago' },
  { name: 'Kemi from Mokola', action: 'just signed up!', time: '25m ago' },
];

/** Below this many real sign-ups the strip would repeat the same few names, so the built-in ones are used. */
const MIN_LIVE_JOINS = 5;
/** Seconds each entry takes to cross, so a longer list moves at the same speed. */
const SECONDS_PER_ENTRY = 3.75;

export function LiveSocialProofTicker() {
  const live = useSiteContent('recent-joins', fetchRecentJoins);
  const reduceMotion = useReducedMotion();
  const notifications =
    live && live.length >= MIN_LIVE_JOINS
      ? live.map((j) => ({
          name: j.place ? `${j.name} from ${j.place}` : j.name,
          action: 'joined iléSure',
          time: relativeTime(j.joinedAt),
        }))
      : FALLBACK_NOTIFICATIONS;

  return (
    <section className="py-6 bg-mustard/10 border-y border-mustard/20 overflow-hidden">
      <div className="flex">
        <motion.div
          className="flex gap-8 pr-8"
          // People who ask their device for less motion get a still strip, not a moving one.
          animate={reduceMotion ? { x: 0 } : { x: [0, -50 + '%'] }}
          transition={{
            duration: notifications.length * SECONDS_PER_ENTRY,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          {[...notifications, ...notifications].map((notification, index) => (
            <div
              key={index}
              // The second copy only exists to make the loop seamless; screen readers get one.
              aria-hidden={index >= notifications.length || undefined}
              className="flex items-center gap-3 whitespace-nowrap flex-shrink-0"
            >
              <div className="w-8 h-8 rounded-full bg-mustard/20 flex items-center justify-center">
                <SparklesIcon size={14} className="text-mustard" />
              </div>
              <span className="text-sm">
                <span className="font-bold text-brown">{notification.name}</span>{' '}
                <span className="text-brown-light">{notification.action}</span>{' '}
                {notification.time && <span className="text-xs text-brown/50">· {notification.time}</span>}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
