// One switch for the homepage layout.
//
// "offseason": no fixtures to show, so the front page leads with the newest
// article, a start-here box for new readers and the section boxes. Results
// live on the round archive (/rounds), not on the homepage.
//
// "inseason": the matchday card (next match or latest result) comes back at
// the top, and the six most recent results sit under the section boxes.
//
// Flip this to "inseason" the week before round 1 of 2027.
export type SiteMode = "offseason" | "inseason";
export const SITE_MODE: SiteMode = "offseason";
