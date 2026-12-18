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
