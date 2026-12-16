// One place for how the site is funded: the tip jar and the (dormant) ads.
//
// Tips: change TIP_JAR to move to another platform; every page, the privacy
// policy and the terms read it from here.
//
// Ads: AdSense stays OFF until ADSENSE.enabled is true AND a real publisher id
// is filled in. Switching it on also needs the Content-Security-Policy change
// and the Google consent message described in docs/adsense.md. Read that first.

export const TIP_JAR = {
  platform: "Buy Me a Coffee",
  url: "https://buymeacoffee.com/seoulelands",
  privacyUrl: "https://buymeacoffee.com/privacy-policy",
  termsUrl: "https://buymeacoffee.com/terms",
} as const;

export const ADSENSE = {
  /** Master switch. Leave false until docs/adsense.md has been worked through. */
  enabled: false,
  /** Publisher id from AdSense > Account > Account information, e.g. "ca-pub-1234567890123456". */
  client: "",
  /** Ad unit id for the slot at the end of match reports and previews (AdSense > Ads > By ad unit). */
  articleEndSlot: "",
} as const;

const CLIENT_PATTERN = /^ca-pub-\d{16}$/;

/** True only when the switch is on and the publisher id looks real. */
export const adsOn = ADSENSE.enabled && CLIENT_PATTERN.test(ADSENSE.client);

/** The line Google expects in /ads.txt ("pub-..." without the "ca-" prefix). */
export function adsTxtBody(): string {
  if (!adsOn) {
    return "# Seoul E-Land Digest carries no advertising.\n# This file lists authorised ad sellers once ads are switched on (see docs/adsense.md).\n";
  }
  const pub = ADSENSE.client.replace(/^ca-/, "");
  return `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`;
}
