import type { FormsConfig, SiteConfig } from '../contentLoader';
import { renderBeehiivForm } from './forms';
import { renderBrandLogo, renderSocialLinks } from './icons';

export function renderFooter(site: SiteConfig, forms?: FormsConfig): string {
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

  const footerNewsletterHtml = forms
    ? `
        <div style="margin-top: 1.5rem; max-width: 440px;">
          <p style="margin: 0 0 0.5rem; font-weight: 700; font-size: 0.9rem; color: var(--white);">The Desk Brief</p>
          ${renderBeehiivForm({
            formKey: 'deskBriefNewsletter',
            formsConfig: forms,
            apiForm: 'newsletter',
            buttonLabel: 'Subscribe',
            placeholder: 'Your email address',
            variant: 'dark',
            idSuffix: 'footer',
          })}
        </div>`
    : '';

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
          ${footerNewsletterHtml}
          <p style="margin: 1rem 0 0; font-size: 0.85rem; color: var(--text-subtle-dark);">
            Editorial &amp; reader support:
            <a href="/contact/" style="color: var(--text-on-dark); text-decoration: underline; text-underline-offset: 3px;">Contact the Desk</a>
          </p>
          ${renderSocialLinks(site.contactEmail, site.social, 'icons')}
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
