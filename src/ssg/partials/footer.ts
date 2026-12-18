import type { SiteConfig } from '../contentLoader';
import { renderBrandLogo } from './icons';

export function renderFooter(site: SiteConfig): string {
  const columnsHtml = (site.footerSitemap || [])
    .map(
      (col) => `
      <div class="footer-col">
        <div class="footer-col__title">${col.title}</div>
        <ul>
          ${col.links.map((l) => `<li><a href="${l.href}">${l.label}</a></li>`).join('')}
        </ul>
      </div>`
    )
    .join('');

  return `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-top footer-top--sitemap">
        <div>
          <a class="brand-wordmark" href="/" aria-label="${site.name} home">
            ${renderBrandLogo(site.name, 'footer')}
          </a>
          <p style="margin: 1rem 0 0; max-width: 38ch; color: var(--text-muted-dark); font-size: 0.94rem;">
            ${site.tagline} Educational guides, conversation scripts, and practical exercises for adults.
          </p>
          <p style="margin: 0.85rem 0 0; font-size: 0.85rem; color: var(--text-subtle-dark);">
            Editorial &amp; reader support:
            <a href="/contact/" style="color: var(--text-on-dark); text-decoration: underline; text-underline-offset: 3px;">Contact the Desk</a>
          </p>
        </div>

        <nav class="footer-sitemap-grid" aria-label="Footer sitemap">
          ${columnsHtml}
        </nav>
      </div>

      <div class="footer-bottom">
        <p class="footer-age" style="margin:0;">${site.ageNotice} ${site.nonMedicalNotice}</p>
        <p style="margin:0;">
          &copy; ${new Date().getFullYear()} ${site.name}. Privacy-first digital publishing &middot; Zero third-party ad trackers.
        </p>
      </div>
    </div>
  </footer>`;
}
