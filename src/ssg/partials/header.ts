import type { SiteConfig } from '../contentLoader';
import { arrowUpRightSvg, closeSvg, menuSvg, renderBrandLogo } from './icons';

function isNavActive(currentPath: string, href: string): boolean {
  if (href === '/') return currentPath === '/';
  return currentPath === href || currentPath.startsWith(href);
}

export function renderHeader(site: SiteConfig, currentPath = '/'): string {
  const navLinks = site.nav
    .map((item) => {
      const active = isNavActive(currentPath, item.href);
      return `<a href="${item.href}"${active ? ' class="is-active" aria-current="page"' : ''}>${item.label}</a>`;
    })
    .join('\n        ');

  const mobileLinks = site.nav
    .map((item) => {
      const active = isNavActive(currentPath, item.href);
      return `<a href="${item.href}"${active ? ' class="is-active" aria-current="page"' : ''}>${item.label}</a>`;
    })
    .join('\n      ');

  const freeActive = isNavActive(currentPath, site.primaryCta.href);

  return `
  <a class="skip-link" href="#main-content">Skip to content</a>
  <div class="scroll-progress" aria-hidden="true" data-scroll-progress></div>
  <div class="film-grain" aria-hidden="true"></div>
  <div class="cursor-glow" aria-hidden="true" data-cursor-glow></div>

  <header class="site-header" data-site-header>
    <div class="site-header__bar">
      <a class="brand-wordmark" href="/" aria-label="${site.name} home"${currentPath === '/' ? ' aria-current="page"' : ''}>
        ${renderBrandLogo(site.name, 'header')}
      </a>

      <nav class="site-nav" aria-label="Primary navigation">
        ${navLinks}
      </nav>

      <div class="header-actions">
        <a class="pill-cta pill-cta--compact header-free-guide-cta${freeActive ? ' is-active-cta' : ''}" href="${site.primaryCta.href}"${freeActive ? ' aria-current="page"' : ''}>
          <span>${site.primaryCta.label}</span>
          <span class="pill-cta__circle">${arrowUpRightSvg}</span>
        </a>
        <button
          type="button"
          class="menu-toggle"
          aria-label="Open menu"
          aria-expanded="false"
          aria-controls="mobile-nav-drawer"
          data-menu-open
        >
          ${menuSvg}
        </button>
      </div>
    </div>
  </header>

  <div
    id="mobile-nav-drawer"
    class="mobile-drawer"
    role="dialog"
    aria-modal="true"
    aria-label="Site navigation"
    data-open="false"
    hidden
  >
    <div class="mobile-drawer__top">
      <a class="brand-wordmark" href="/" aria-label="${site.name} home">
        ${renderBrandLogo(site.name, 'header')}
      </a>
      <button type="button" class="menu-toggle" aria-label="Close menu" data-menu-close>
        ${closeSvg}
      </button>
    </div>

    <nav class="mobile-drawer__links" aria-label="Mobile navigation">
      ${mobileLinks}
      <a class="pill-cta mobile-drawer__cta" href="${site.primaryCta.href}">
        <span>${site.primaryCta.label}</span>
        <span class="pill-cta__circle">${arrowUpRightSvg}</span>
      </a>
    </nav>

    <div class="mobile-drawer__meta">
      <p style="margin:0 0 0.35rem; color: var(--white); font-weight: 600;">${site.ageNotice}</p>
      <p style="margin:0;">${site.nonMedicalNotice}</p>
    </div>
  </div>`;
}
