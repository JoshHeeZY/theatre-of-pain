export const SITE_TITLE = 'Theatre of Pain';
export const SITE_TAGLINE = 'A Manchester United fan blog. Hope, despair, and everything in between.';
export const SITE_DESCRIPTION =
  'Unofficial Manchester United fan blog: match reports, transfer talk, opinion and history from the Stretford End of the internet.';

export const CATEGORIES = {
  'match-reports': { label: 'Match Reports', blurb: 'Ninety minutes (plus stoppage time, obviously) of reaction.' },
  transfers: { label: 'Transfer Talk', blurb: 'Rumours, ITKs and the annual summer of hope.' },
  opinion: { label: 'Opinion', blurb: 'Hot takes, cold takes and lukewarm despair.' },
  history: { label: 'History', blurb: 'For when the present is too much to bear.' },
} as const;

export type CategoryKey = keyof typeof CATEGORIES;
export const CATEGORY_KEYS = Object.keys(CATEGORIES) as [CategoryKey, ...CategoryKey[]];

// Giscus comments (https://giscus.app). Comments are stored as GitHub Discussions in the repo.
// repoId and categoryId come from the giscus.app configuration page.
export const GISCUS = {
  repo: 'JoshHeeZY/theatre-of-pain',
  repoId: 'R_kgDOV0-LkQ',
  category: 'Announcements',
  categoryId: 'DIC_kwDOV0-Lkc4DMi5c',
} as const;

// Buttondown newsletter (https://buttondown.com). Set username to your Buttondown username
// (Settings → Basics). Until it is set, the signup forms stay hidden and the sidebar
// shows the RSS link instead. In Buttondown, turn on RSS-to-email with
// https://theatre-of-pain.netlify.app/rss.xml so each new post is emailed automatically.
export const BUTTONDOWN = {
  username: '',
} as const;
