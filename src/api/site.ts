import { API_ENDPOINTS } from '../lib/config';
import {
  parseBlogPost, parseBlogSummary, parseJob, parseListingCard, parsePressItem, parsePressKit, parseRecentJoin,
  parseTestimonial, parseVideoStory,
  type BlogCategory, type BlogPage, type BlogPostFull, type BlogSummary, type JobOpening, type ListingCard,
  type PressItem, type PressKit, type RecentJoin, type ReviewFormValues, type SiteTestimonial, type SiteVideoStory,
} from '../lib/siteContent';

/** A slow API must never hold a section back: after this the built-in content stays. */
const READ_TIMEOUT_MS = 6000;
const WRITE_TIMEOUT_MS = 15000;

/** fetch that gives up after `ms`, and also stops when the caller's signal does. */
async function fetchWithTimeout(url: string, init: RequestInit, ms: number, signal?: AbortSignal): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  const stop = () => controller.abort();
  signal?.addEventListener('abort', stop);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', stop);
  }
}

/** The items of a public list, or null when it could not be read (so the caller keeps its fallback). */
async function readList<T>(url: string, parse: (raw: unknown) => T | null, signal?: AbortSignal): Promise<T[] | null> {
  try {
    const res = await fetchWithTimeout(url, { headers: { Accept: 'application/json' } }, READ_TIMEOUT_MS, signal);
    if (!res.ok) return null;
    const body = await res.json();
    const items: unknown = body?.data?.items;
    if (!Array.isArray(items)) return null;
    return items.map(parse).filter((item): item is T => item !== null);
  } catch {
    return null;
  }
}

export const fetchStudentReviews = (signal?: AbortSignal): Promise<SiteTestimonial[] | null> =>
  readList(API_ENDPOINTS.site.testimonials('student'), parseTestimonial, signal);

export const fetchAgentStories = (signal?: AbortSignal): Promise<SiteTestimonial[] | null> =>
  readList(API_ENDPOINTS.site.testimonials('agent'), parseTestimonial, signal);

export const fetchVideoStories = (signal?: AbortSignal): Promise<SiteVideoStory[] | null> =>
  readList(API_ENDPOINTS.site.videos, parseVideoStory, signal);

export const fetchRecentJoins = (signal?: AbortSignal): Promise<RecentJoin[] | null> =>
  readList(API_ENDPOINTS.site.recentJoins, parseRecentJoin, signal);

// ── Reviews written by visitors ───────────────────────────────────────────────────────────

export type ReviewFailure = 'rate_limited' | 'already_pending' | 'invalid' | 'expired' | 'failed';

export type ReviewResult = { ok: true } | { ok: false; reason: ReviewFailure; message: string };

const GENERIC_FAILURE = 'We could not send your review just now. Please try again, or email ilesuresupport@gmail.com.';

/** Turn a response into a result the form can show. Server wording is used only for the cases it words well. */
async function toReviewResult(res: Response): Promise<ReviewResult> {
  const body = await res.json().catch(() => null);
  if (res.ok && body?.success) return { ok: true };
  const serverMessage: string = typeof body?.error?.message === 'string' ? body.error.message : '';
  if (res.status === 429) return { ok: false, reason: 'rate_limited', message: 'You have sent several reviews already. Please try again later.' };
  if (res.status === 409) return { ok: false, reason: 'already_pending', message: serverMessage || 'You already have a review waiting for approval.' };
  if (res.status === 404) return { ok: false, reason: 'expired', message: serverMessage || 'This link has expired or has already been used.' };
  if (res.status === 400) return { ok: false, reason: 'invalid', message: serverMessage || 'Please check the form and try again.' };
  return { ok: false, reason: 'failed', message: GENERIC_FAILURE };
}

const reviewBody = (form: ReviewFormValues) => ({
  rating: form.rating,
  fullName: form.fullName.trim(),
  occupation: form.occupation.trim(),
  department: form.department.trim(),
  location: form.location.trim(),
  message: form.message.trim(),
});

/**
 * POST the "Submit my review" form. `website` is the honeypot: a field people never see,
 * sent as typed so the server can discard what a form-filling bot completes.
 */
export async function submitReview(form: ReviewFormValues, website: string): Promise<ReviewResult> {
  try {
    const res = await fetchWithTimeout(
      API_ENDPOINTS.site.submitReview,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...reviewBody(form), email: form.email.trim(), website }),
      },
      WRITE_TIMEOUT_MS,
    );
    return await toReviewResult(res);
  } catch {
    return { ok: false, reason: 'failed', message: GENERIC_FAILURE };
  }
}

export interface ReviewForEdit {
  form: ReviewFormValues;
  /** What the team asked the visitor to change. */
  adminNote: string;
}

export type ReviewForEditResult = { ok: true; review: ReviewForEdit } | { ok: false; reason: 'expired' | 'failed' };

/** The review a "changes requested" email link points at. */
export async function fetchReviewForEdit(token: string, signal?: AbortSignal): Promise<ReviewForEditResult> {
  try {
    const res = await fetchWithTimeout(API_ENDPOINTS.site.reviewEdit(token), { headers: { Accept: 'application/json' } }, WRITE_TIMEOUT_MS, signal);
    if (res.status === 404) return { ok: false, reason: 'expired' };
    const body = await res.json().catch(() => null);
    const d = body?.data;
    if (!res.ok || !body?.success || !d || typeof d !== 'object') return { ok: false, reason: 'failed' };
    const str = (v: unknown) => (typeof v === 'string' ? v : '');
    const rating = Math.round(Number(d.rating));
    return {
      ok: true,
      review: {
        form: {
          rating: rating >= 1 && rating <= 5 ? rating : 5,
          fullName: str(d.fullName),
          email: '',
          location: str(d.location),
          occupation: str(d.occupation) || str(d.schoolYear),
          department: str(d.department),
          message: str(d.message),
        },
        adminNote: str(d.adminNote),
      },
    };
  } catch {
    return { ok: false, reason: 'failed' };
  }
}

/** Save the corrected review. The link works once: after this it is retired. */
export async function saveEditedReview(token: string, form: ReviewFormValues): Promise<ReviewResult> {
  try {
    const res = await fetchWithTimeout(
      API_ENDPOINTS.site.reviewEdit(token),
      { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(reviewBody(form)) },
      WRITE_TIMEOUT_MS,
    );
    return await toReviewResult(res);
  } catch {
    return { ok: false, reason: 'failed', message: GENERIC_FAILURE };
  }
}

// ── Blog, Press & Media, Careers ──────────────────────────────────────────────────────────

/** A single item: the parsed value, 'missing' for a 404 (unpublished, closed, wrong address), or null when it could not be read. */
async function readOne<T>(url: string, parse: (data: unknown) => T | null, signal?: AbortSignal): Promise<T | 'missing' | null> {
  try {
    const res = await fetchWithTimeout(url, { headers: { Accept: 'application/json' } }, READ_TIMEOUT_MS, signal);
    if (res.status === 404) return 'missing';
    if (!res.ok) return null;
    const body = await res.json();
    return body?.success ? parse(body.data) : null;
  } catch {
    return null;
  }
}

/** One page of published posts, newest first, or null when the blog could not be read. */
export async function fetchBlogPage(category: BlogCategory | null, page: number, signal?: AbortSignal): Promise<BlogPage | null> {
  const query = new URLSearchParams({ page: String(page) });
  if (category) query.set('category', category);
  const result = await readOne(API_ENDPOINTS.site.blog(query.toString()), (d) => {
    const data = d as Record<string, unknown> | null;
    if (!data || !Array.isArray(data.items)) return null;
    return {
      items: data.items.map(parseBlogSummary).filter((p): p is BlogSummary => p !== null),
      page: Number(data.page) || page,
      pages: Math.max(1, Number(data.pages) || 1),
      total: Math.max(0, Number(data.total) || 0),
    };
  }, signal);
  return result === 'missing' ? null : result;
}

export type BlogPostResult = { post: BlogPostFull; related: BlogSummary[] };

export function fetchBlogPost(slug: string, signal?: AbortSignal): Promise<BlogPostResult | 'missing' | null> {
  return readOne(API_ENDPOINTS.site.blogPost(slug), (d) => {
    const data = d as Record<string, unknown> | null;
    const post = parseBlogPost(data?.post);
    if (!post) return null;
    const related = Array.isArray(data?.related) ? data.related.map(parseBlogSummary).filter((p): p is BlogSummary => p !== null) : [];
    return { post, related };
  }, signal);
}

export const fetchLatestListings = (signal?: AbortSignal): Promise<ListingCard[] | null> =>
  readList(API_ENDPOINTS.site.latestListings, parseListingCard, signal);

export async function fetchPress(signal?: AbortSignal): Promise<{ items: PressItem[]; pressKit: PressKit } | null> {
  const result = await readOne(API_ENDPOINTS.site.press, (d) => {
    const data = d as Record<string, unknown> | null;
    if (!data || !Array.isArray(data.items)) return null;
    return {
      items: data.items.map(parsePressItem).filter((p): p is PressItem => p !== null),
      pressKit: parsePressKit(data.pressKit),
    };
  }, signal);
  return result === 'missing' ? null : result;
}

export const fetchJobs = (signal?: AbortSignal): Promise<JobOpening[] | null> =>
  readList(API_ENDPOINTS.site.jobs, parseJob, signal);

export function fetchJob(id: string, signal?: AbortSignal): Promise<JobOpening | 'missing' | null> {
  if (!/^[a-f0-9]{24}$/i.test(id)) return Promise.resolve('missing');
  return readOne(API_ENDPOINTS.site.job(id), parseJob, signal);
}
