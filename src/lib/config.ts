// BUGFIX (QA-MKT-003): this silently fell back to the PRODUCTION API whenever
// VITE_API_URL was unset, and no env file existed in this project, so every local and
// staging build posted real names, emails and phone numbers to prod, which does not
// answer. Fail loudly in development instead of quietly targeting production; keep the
// production default only for a production build.
const rawConfiguredUrl = import.meta.env.VITE_API_URL;

// BUGFIX: Prevent legacy onrender.com backend URL (set in Vercel project env)
// from pointing production traffic to the dormant Render instance.
const configuredApiUrl = rawConfiguredUrl?.includes('onrender.com')
  ? 'https://api.ilesure.com'
  : rawConfiguredUrl;

if (!configuredApiUrl && import.meta.env.DEV) {
  console.error(
    '[config] VITE_API_URL is not set. Create ilesure-home/.env.development with ' +
    'VITE_API_URL=http://localhost:4000, falling back to localhost so this build cannot ' +
    'post real submissions to the production API.'
  );
}

// FOLLOW-UP (QA-MKT-003): the warning above was added in an earlier round, but the value
// underneath it still resolved to production — so a developer with no env file got a red
// console message and their test submissions went to the live API anyway. Warning about a
// thing while still doing it is not a fix.
//
// In development the fallback is now localhost: a missing env file yields connection refused,
// which is a loud, local, harmless failure. Production builds are unaffected — they keep the
// production default, and a production build with VITE_API_URL unset is the one case where
// defaulting to the real API is correct.
const API_BASE_URL = configuredApiUrl || (import.meta.env.DEV ? 'http://localhost:4000' : 'https://api.ilesure.com');

export const API_ENDPOINTS = {
  support: {
    // Unauthenticated ticket endpoint, persists to SupportTicket server-side.
    submit: `${API_BASE_URL}/api/v1/support/chat`,
  },
  upgradeRequests: {
    public: `${API_BASE_URL}/api/v1/upgrade-requests/public`,
    submit: `${API_BASE_URL}/api/v1/upgrade-requests`,
    upvote: (id: string) => `${API_BASE_URL}/api/v1/upgrade-requests/${id}/upvote`,
  },
  tiers: {
    // Public tier catalogue (no auth), rendered by the pricing section.
    list: `${API_BASE_URL}/api/v1/tiers`,
  },
  waitlist: {
    join: `${API_BASE_URL}/api/v1/waitlist`,
    count: `${API_BASE_URL}/api/v1/waitlist/count`,
  },

  site: {
    // Website content managed in the admin console (no auth).
    testimonials: (kind: 'student' | 'agent') => `${API_BASE_URL}/api/v1/site/testimonials?kind=${kind}`,
    videos: `${API_BASE_URL}/api/v1/site/videos`,
    recentJoins: `${API_BASE_URL}/api/v1/site/recent-joins`,
    submitReview: `${API_BASE_URL}/api/v1/site/reviews`,
    reviewEdit: (token: string) => `${API_BASE_URL}/api/v1/site/reviews/edit/${encodeURIComponent(token)}`,
    blog: (query: string) => `${API_BASE_URL}/api/v1/site/blog${query ? `?${query}` : ''}`,
    blogPost: (slug: string) => `${API_BASE_URL}/api/v1/site/blog/${encodeURIComponent(slug)}`,
    latestListings: `${API_BASE_URL}/api/v1/site/blog/latest-listings`,
    press: `${API_BASE_URL}/api/v1/site/press`,
    jobs: `${API_BASE_URL}/api/v1/site/jobs`,
    job: (id: string) => `${API_BASE_URL}/api/v1/site/jobs/${encodeURIComponent(id)}`,
  },

  roommate: {
    matches: `${API_BASE_URL}/api/v1/roommate/matches`,
    profile: `${API_BASE_URL}/api/v1/roommate/profile`,
  },
} as const;

export default API_BASE_URL;