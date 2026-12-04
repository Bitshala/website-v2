// Bitshala Monthly issues, newest first. Each one has its own page under
// src/pages/blogs/; this list feeds the Newsletter tab on /blogs.
export type NewsletterIssue = {
  slug: string;
  title: string;
  edition: string;
  date: string; // ISO date the issue went out
  summary: string;
  cover: string;
  coverAlt: string;
};

export const newsletters: NewsletterIssue[] = [
  {
    slug: "newsletter-nov-2026",
    title: "A new beginning",
    edition: "Nov 2026 · First edition",
    date: "2026-12-04",
    summary:
      "Seven new fellows, six days in Jaipur for BOSS Summit and Bitmela, two cohorts graduated, meetups in three cities and five weekly clubs.",
    cover: "/blogs/newsletter-nov-2026/boss-crew.jpg",
    coverAlt:
      "The BOSS Summit Winter 2026 crew in matching pink T-shirts, Jaipur",
  },
];
