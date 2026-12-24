/**
 * Ad settings. Change values here, no other code needs to change.
 *
 * enabled: false keeps every ad slot out of the page (no space reserved, no scripts loaded).
 * Turn it on only after Google AdSense approves the site and you have filled in `client` and the unit ids.
 * TODO(owner): AdSense publisher id (ca-pub-...) and one ad unit id per placement below.
 * TODO(owner): put the same publisher id into public/ads.txt.
 */
export const ADS = {
  enabled: false,
  network: 'adsense' as 'adsense',
  client: 'ca-pub-0000000000000000',
  /** When an ad does not fill, show a quiet promo for one of our own tools instead of an empty box. */
  houseAds: true,
  /** Which spots are on, by page type. */
  placements: {
    tool: { afterResult: true, inContent: true, stickyMobile: false },
    blog: { afterIntro: true, mid: true },
    today: { sponsor: false },
    home: {},
  },
  /** AdSense ad unit ids (strings of digits). Placeholders until approval. */
  units: { toolAfterResult: '0000000001', toolInContent: '0000000002', toolSticky: '0000000003', blogAfterIntro: '0000000004', blogMid: '0000000005', todaySponsor: '0000000006' },
} as const;

export type Placement = 'toolAfterResult' | 'toolInContent' | 'toolSticky' | 'blogAfterIntro' | 'blogMid' | 'todaySponsor';

const ON: Record<Placement, boolean> = {
  toolAfterResult: ADS.placements.tool.afterResult,
  toolInContent: ADS.placements.tool.inContent,
  toolSticky: ADS.placements.tool.stickyMobile,
  blogAfterIntro: ADS.placements.blog.afterIntro,
  blogMid: ADS.placements.blog.mid,
  todaySponsor: ADS.placements.today.sponsor,
};
export const adOn = (p: Placement) => ADS.enabled && ON[p];
