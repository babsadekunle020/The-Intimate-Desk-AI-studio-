import type { SiteDataBundle } from './contentLoader';
import { renderRobotsTxt, renderRssXml, renderSitemapXml } from './pages/renderFeeds';

export function renderFeeds(data: SiteDataBundle, paths: string[]) {
  return {
    sitemapXml: renderSitemapXml(data, paths),
    rssXml: renderRssXml(data),
    robotsTxt: renderRobotsTxt(data.site.domain),
  };
}
