/**
 * Website content managed in the admin console: the shapes the public API returns, and the
 * small pure helpers the sections share. Nothing here touches the network or the DOM.
 */

export interface SiteTestimonial {
  id: string;
  kind: 'student' | 'agent';
  fullName: string;
  rating: number;
  message: string;
  occupation: string;
  department: string;
  schoolYear: string;
  location: string;
  company: string;
  resultStat: string;
  featured: boolean;
}

export interface SiteVideoStory {
  id: string;
  headerText: string;
  name: string;
  location: string;
  sourceType: 'upload' | 'link';
  provider: string;
  videoUrl: string;
  thumbnailUrl: string;
  durationSeconds: number | null;
}

export interface RecentJoin {
  /** First name only; the server never sends more. */
  name: string;
  place: string;
  joinedAt: string;
}

const text = (value: unknown, max: number): string => (typeof value === 'string' ? value.trim().slice(0, max) : '');

/** The address when it is a well-formed https URL, otherwise ''. Nothing else is ever linked or loaded. */
export function httpsUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

/** A whole number of stars from 1 to 5, whatever was sent. */
export function clampRating(value: unknown): number {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return 5;
  return Math.min(5, Math.max(1, n));
}

// The API is ours, but the site must not break (or render something odd) if a field is
// missing or of the wrong type, so every item is rebuilt field by field.

export function parseTestimonial(raw: unknown): SiteTestimonial | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const fullName = text(r.fullName, 120);
  const message = text(r.message, 1000);
  if (!fullName || !message) return null;
  return {
    id: text(r.id, 64) || `${fullName}:${message.slice(0, 24)}`,
    kind: r.kind === 'agent' ? 'agent' : 'student',
    fullName,
    rating: clampRating(r.rating),
    message,
    occupation: text(r.occupation, 120),
    department: text(r.department, 120),
    schoolYear: text(r.schoolYear, 60),
    location: text(r.location, 120),
    company: text(r.company, 120),
    resultStat: text(r.resultStat, 120),
    featured: r.featured === true,
  };
}

export function parseVideoStory(raw: unknown): SiteVideoStory | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const headerText = text(r.headerText, 200);
  const name = text(r.name, 120);
  const videoUrl = httpsUrl(r.videoUrl);
  if (!headerText || !name || !videoUrl) return null;
  const duration = Number(r.durationSeconds);
  return {
    id: text(r.id, 64) || videoUrl,
    headerText,
    name,
    location: text(r.location, 120),
    sourceType: r.sourceType === 'upload' ? 'upload' : 'link',
    provider: text(r.provider, 40),
    videoUrl,
    thumbnailUrl: httpsUrl(r.thumbnailUrl),
    durationSeconds: Number.isFinite(duration) && duration > 0 ? Math.round(duration) : null,
  };
}

export function parseRecentJoin(raw: unknown): RecentJoin | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const name = text(r.name, 40);
  const joinedAt = text(r.joinedAt, 40);
  if (!name || Number.isNaN(Date.parse(joinedAt))) return null;
  return { name, place: text(r.place, 60), joinedAt };
}

/** "Tolu Adebayo" -> "TA"; one name -> its first letter. */
export function initialsOf(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0].charAt(0);
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : '';
  return (first + last).toUpperCase();
}

/** The line under a student's name: "Year 2 student, Law · Bodija". Empty parts are left out. */
export function studentByline(t: Pick<SiteTestimonial, 'occupation' | 'schoolYear' | 'department' | 'location'>): string {
  const role = [t.occupation || t.schoolYear, t.department].filter(Boolean).join(', ');
  return [role, t.location].filter(Boolean).join(' · ');
}

/** The line under an agent's name: "Property Agent · Ade Homes · Ibadan". */
export function agentByline(t: Pick<SiteTestimonial, 'occupation' | 'company' | 'location'>): string {
  return [t.occupation, t.company, t.location].filter(Boolean).join(' · ');
}

/**
 * The reviews for the scrolling wall. With no live reviews, all the built-in examples; with
 * a few, the live ones first, topped up from the examples until there are enough that the
 * three columns do not look sparse; with enough, only live ones.
 */
export function wallReviews(live: SiteTestimonial[] | null, fallback: SiteTestimonial[], minimum = 6): SiteTestimonial[] {
  const items = live ?? [];
  if (items.length === 0) return fallback;
  if (items.length >= minimum) return items;
  return [...items, ...fallback.slice(0, minimum - items.length)];
}

/** Deal items into columns in order (1st to column 1, 2nd to column 2, ...), so the first ones sit at the top. */
export function splitIntoColumns<T>(items: T[], columns: number): T[][] {
  const out: T[][] = Array.from({ length: columns }, () => []);
  items.forEach((item, i) => out[i % columns].push(item));
  return out;
}

/** 134 -> "2:14". */
export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

/** "just now", "5m ago", "3h ago", "2d ago", "3w ago", "4mo ago". */
export function relativeTime(iso: string, now: number = Date.now()): string {
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return '';
  const minutes = Math.floor(Math.max(0, now - then) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return 'over a year ago';
}

// ── The review form ───────────────────────────────────────────────────────────────────────

export const REVIEW_MESSAGE_MIN = 20;
export const REVIEW_MESSAGE_MAX = 600;

export interface ReviewFormValues {
  rating: number;
  fullName: string;
  email: string;
  location: string;
  occupation: string;
  department: string;
  message: string;
}

export const emptyReviewForm = (): ReviewFormValues => ({
  rating: 5, fullName: '', email: '', location: '', occupation: '', department: '', message: '',
});

/** The first thing wrong with the form, in the visitor's words, or null. Mirrors the server's checks. */
export function reviewFormProblem(form: ReviewFormValues, needsEmail: boolean): string | null {
  if (form.fullName.trim().length < 2) return 'Please enter your full name.';
  if (!form.location.trim()) return 'Please enter your university.';
  if (needsEmail && !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(form.email.trim())) return 'Please enter a valid email address.';
  if (!(form.rating >= 1 && form.rating <= 5)) return 'Please choose a rating from 1 to 5 stars.';
  const length = form.message.trim().length;
  if (length < REVIEW_MESSAGE_MIN) return `Please tell us a little more (at least ${REVIEW_MESSAGE_MIN} characters).`;
  if (length > REVIEW_MESSAGE_MAX) return `Please keep your review under ${REVIEW_MESSAGE_MAX} characters.`;
  return null;
}

// ── Blog, Press & Media, Careers ──────────────────────────────────────────────────────────

export const BLOG_CATEGORIES = ['guides', 'student-life', 'agents', 'news'] as const;
export type BlogCategory = (typeof BLOG_CATEGORIES)[number];
export const BLOG_CATEGORY_LABELS: Record<BlogCategory, string> = {
  guides: 'Guides',
  'student-life': 'Student life',
  agents: 'For agents',
  news: 'News',
};
export const isBlogCategory = (v: unknown): v is BlogCategory =>
  typeof v === 'string' && (BLOG_CATEGORIES as readonly string[]).includes(v);

export interface BlogSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImageUrl: string;
  category: BlogCategory;
  tags: string[];
  authorName: string;
  publishedAt: string;
  readMinutes: number;
}

export interface BlogPostFull extends BlogSummary {
  body: string;
  updatedAt: string;
}

export interface BlogPage {
  items: BlogSummary[];
  page: number;
  pages: number;
  total: number;
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function parseBlogSummary(raw: unknown): BlogSummary | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const slug = text(r.slug, 90);
  const title = text(r.title, 200);
  if (!SLUG.test(slug) || !title) return null;
  const minutes = Math.round(Number(r.readMinutes));
  return {
    id: text(r.id, 64) || slug,
    slug,
    title,
    excerpt: text(r.excerpt, 400),
    coverImageUrl: httpsUrl(r.coverImageUrl),
    category: isBlogCategory(r.category) ? r.category : 'guides',
    tags: Array.isArray(r.tags) ? r.tags.map((t) => text(t, 30)).filter(Boolean).slice(0, 8) : [],
    authorName: text(r.authorName, 80) || 'The iléSure Team',
    publishedAt: Number.isNaN(Date.parse(text(r.publishedAt, 40))) ? '' : text(r.publishedAt, 40),
    readMinutes: Number.isFinite(minutes) && minutes > 0 ? minutes : 1,
  };
}

export function parseBlogPost(raw: unknown): BlogPostFull | null {
  const summary = parseBlogSummary(raw);
  if (!summary) return null;
  const r = raw as Record<string, unknown>;
  return { ...summary, body: typeof r.body === 'string' ? r.body : '', updatedAt: text(r.updatedAt, 40) };
}

export interface ListingCard {
  id: string;
  title: string;
  area: string;
  priceText: string;
  imageUrl: string;
  url: string;
}

export function parseListingCard(raw: unknown): ListingCard | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const title = text(r.title, 120);
  const url = httpsUrl(r.url);
  const imageUrl = httpsUrl(r.imageUrl);
  if (!title || !url || !imageUrl) return null;
  return { id: text(r.id, 64) || url, title, area: text(r.area, 80), priceText: text(r.priceText, 60), imageUrl, url };
}

export interface PressItem {
  id: string;
  type: 'release' | 'mention';
  title: string;
  outlet: string;
  date: string;
  summary: string;
  url: string;
  logoUrl: string;
}

export function parsePressItem(raw: unknown): PressItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const title = text(r.title, 200);
  if (!title) return null;
  return {
    id: text(r.id, 64) || title,
    type: r.type === 'release' ? 'release' : 'mention',
    title,
    outlet: text(r.outlet, 120),
    date: Number.isNaN(Date.parse(text(r.date, 40))) ? '' : text(r.date, 40),
    summary: text(r.summary, 600),
    url: httpsUrl(r.url),
    logoUrl: httpsUrl(r.logoUrl),
  };
}

export interface PressKit {
  boilerplate: string;
  contactName: string;
  contactEmail: string;
  logoUrl: string;
  logoPackUrl: string;
  brandSheetUrl: string;
}

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export function parsePressKit(raw: unknown): PressKit {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const email = text(r.contactEmail, 320);
  return {
    boilerplate: text(r.boilerplate, 2000),
    contactName: text(r.contactName, 120),
    contactEmail: EMAIL.test(email) ? email : '',
    logoUrl: httpsUrl(r.logoUrl),
    logoPackUrl: httpsUrl(r.logoPackUrl),
    brandSheetUrl: httpsUrl(r.brandSheetUrl),
  };
}

export const WORK_MODE_LABELS: Record<string, string> = { 'on-site': 'On-site', hybrid: 'Hybrid', remote: 'Remote' };
export const EMPLOYMENT_TYPE_LABELS: Record<string, string> = {
  'full-time': 'Full-time', 'part-time': 'Part-time', contract: 'Contract', internship: 'Internship',
};

export interface JobOpening {
  id: string;
  title: string;
  team: string;
  location: string;
  workMode: string;
  employmentType: string;
  summary: string;
  closingDate: string;
  applyEmail: string;
  applyUrl: string;
  postedAt: string;
  description: string;
}

export function parseJob(raw: unknown): JobOpening | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const id = text(r.id, 64);
  const title = text(r.title, 120);
  if (!/^[a-f0-9]{24}$/i.test(id) || !title) return null;
  const email = text(r.applyEmail, 320);
  const workMode = text(r.workMode, 20);
  const employmentType = text(r.employmentType, 20);
  return {
    id,
    title,
    team: text(r.team, 80),
    location: text(r.location, 120),
    workMode: WORK_MODE_LABELS[workMode] ? workMode : '',
    employmentType: EMPLOYMENT_TYPE_LABELS[employmentType] ? employmentType : '',
    summary: text(r.summary, 400),
    closingDate: Number.isNaN(Date.parse(text(r.closingDate, 40))) ? '' : text(r.closingDate, 40),
    applyEmail: EMAIL.test(email) ? email : '',
    applyUrl: httpsUrl(r.applyUrl),
    postedAt: text(r.postedAt, 40),
    description: typeof r.description === 'string' ? r.description : '',
  };
}

/** "8 December 2026". Empty when the date cannot be read. */
export function formatLongDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** A mailto: link with a subject, for "Apply" and the press contact. */
export function mailtoLink(email: string, subject: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
}

/** Where people can write about working at iléSure when no role fits, or a role has no address. */
export const GENERAL_CAREERS_EMAIL = 'ilesuresupport@gmail.com';
