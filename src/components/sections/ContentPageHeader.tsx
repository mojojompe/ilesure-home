import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface Props {
  eyebrow: string;
  icon?: ReactNode;
  title: ReactNode;
  subtext: string;
  children?: ReactNode;
}

/**
 * The top of the Blog, Press and Careers pages: the same pill, title and line these pages
 * have always had, kept compact so the posts, coverage and roles start above the fold.
 */
export function ContentPageHeader({ eyebrow, icon, title, subtext, children }: Props) {
  return (
    <motion.header
      className="text-center max-w-3xl mx-auto space-y-5"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.5 }}
    >
      <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-mustard-50 text-mustard-700 text-xs font-black uppercase tracking-wider border border-mustard-200">
        {icon}
        {eyebrow}
      </span>
      <h1 className="text-4xl sm:text-6xl font-black text-brown tracking-tight leading-tight">{title}</h1>
      <p className="text-lg sm:text-xl text-brown-light">{subtext}</p>
      {children}
    </motion.header>
  );
}
