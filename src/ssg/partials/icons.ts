export const arrowUpRightSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
  <path d="M4.5 11.5L11.5 4.5M11.5 4.5H5.75M11.5 4.5V10.25" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

export const checkSvg = `<svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
  <path d="M2.5 6.2L4.9 8.6L9.5 3.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

export const plusSvg = `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
  <path d="M7 2.25V11.75M2.25 7H11.75" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
</svg>`;

export const menuSvg = `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
  <path d="M3 5.5H15M3 12.5H15" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
</svg>`;

export const closeSvg = `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
  <path d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
</svg>`;

export const BRAND_LOGO_PATH = '/assets/aistudio/file_0000000059f8821082c2faae0f0e45df_ae472c56.png';

export function renderBrandLogo(siteName: string, variant: 'header' | 'footer' = 'header'): string {
  const cls = variant === 'footer' ? 'brand-logo brand-logo--footer' : 'brand-logo';
  return `<span class="${cls}"><img src="${BRAND_LOGO_PATH}" alt="${siteName}" width="1254" height="1254" decoding="async" /></span>`;
}

export const brandMarkSvg = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
  <rect x="2.5" y="2.5" width="11" height="11" rx="2.5" stroke="#FFE500" stroke-width="1.5"/>
  <path d="M8 5V11M5.5 7.5H10.5" stroke="#FFE500" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

export const shieldSvg = `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
  <path d="M8 1.75L13.25 3.85V7.75C13.25 11.05 11.05 13.75 8 14.75C4.95 13.75 2.75 11.05 2.75 7.75V3.85L8 1.75Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M5.75 8.1L7.35 9.65L10.35 6.45" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

export const emailIconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" stroke-width="1.8"/>
  <path d="M3.8 7L11.1 12.6C11.63 13 12.37 13 12.9 12.6L20.2 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

export const xIconSvg = `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
</svg>`;

export const whatsappIconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.2 8.2 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.8-.23-.09-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.57.12.17 1.75 2.67 4.24 3.75.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.08.15-1.18-.06-.1-.23-.17-.48-.29Z"/>
</svg>`;

export const tiktokIconSvg = `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.34 0 .66.06.96.16V8.99a6.34 6.34 0 0 0-.96-.08A6.34 6.34 0 0 0 3.15 15.25 6.34 6.34 0 0 0 9.49 21.6a6.34 6.34 0 0 0 6.34-6.35V8.76a8.26 8.26 0 0 0 4.77 1.51V6.82a4.8 4.8 0 0 1-1.01-.13Z"/>
</svg>`;

export interface SocialLinksConfig {
  x?: string;
  whatsapp?: string;
  tiktok?: string;
}

function escapeAttr(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function normalizeExternalHref(raw?: string): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('mailto:')) {
    return trimmed;
  }
  return '';
}

export function renderSocialLinks(
  contactEmail: string,
  social?: SocialLinksConfig,
  variant: 'icons' | 'labeled' = 'icons'
): string {
  const emailHref = contactEmail ? `mailto:${contactEmail.trim()}` : '';
  const items = [
    {
      label: 'Email',
      shortLabel: 'Email',
      href: emailHref,
      icon: emailIconSvg,
      external: false,
      fallbackNote: contactEmail || 'Coming soon',
    },
    {
      label: 'X profile',
      shortLabel: 'X',
      href: normalizeExternalHref(social?.x),
      icon: xIconSvg,
      external: true,
      fallbackNote: 'Link coming soon',
    },
    {
      label: 'WhatsApp Business',
      shortLabel: 'WhatsApp Business',
      href: normalizeExternalHref(social?.whatsapp),
      icon: whatsappIconSvg,
      external: true,
      fallbackNote: 'Link coming soon',
    },
    {
      label: 'TikTok',
      shortLabel: 'TikTok',
      href: normalizeExternalHref(social?.tiktok),
      icon: tiktokIconSvg,
      external: true,
      fallbackNote: 'Link coming soon',
    },
  ];

  if (variant === 'labeled') {
    const chips = items
      .map((item) => {
        if (item.href) {
          const extAttrs = item.external ? ' target="_blank" rel="noopener noreferrer"' : '';
          return `<a class="social-chip" href="${escapeAttr(item.href)}"${extAttrs} aria-label="${escapeAttr(item.label)}">
            <span class="social-chip__icon">${item.icon}</span>
            <span class="social-chip__label">${item.shortLabel}</span>
          </a>`;
        }
        return `<span class="social-chip is-pending" aria-disabled="true" title="${escapeAttr(item.fallbackNote)}">
            <span class="social-chip__icon">${item.icon}</span>
            <span class="social-chip__label">${item.shortLabel}</span>
            <span class="social-chip__meta">Soon</span>
          </span>`;
      })
      .join('\n          ');

    return `<div class="social-chip-grid" aria-label="Contact and social channels">
          ${chips}
        </div>`;
  }

  const buttons = items
    .map((item) => {
      if (item.href) {
        const extAttrs = item.external ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a class="social-icon-btn" href="${escapeAttr(item.href)}"${extAttrs} aria-label="${escapeAttr(item.label)}" title="${escapeAttr(item.label)}">${item.icon}</a>`;
      }
      return `<span class="social-icon-btn is-pending" role="img" aria-label="${escapeAttr(item.label)} (${escapeAttr(item.fallbackNote)})" aria-disabled="true" title="${escapeAttr(item.label)} — ${escapeAttr(item.fallbackNote)}">${item.icon}</span>`;
    })
    .join('\n            ');

  return `<div class="social-icon-row" aria-label="Contact and social channels">
            ${buttons}
          </div>`;
}

