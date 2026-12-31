import type { FormsConfig } from '../contentLoader';
import { arrowUpRightSvg } from './icons';

export type SubscribeFormType = 'guide' | 'newsletter' | 'waitlist';
export type SubscribeMarket = 'africa' | 'us';

interface FormDefaults {
  redirectUrl: string;
  consentHtml: string;
}

const FORM_DEFAULTS: Record<SubscribeFormType, FormDefaults> = {
  guide: {
    redirectUrl: '/free-guide/thank-you/',
    consentHtml:
      'I am 18 or over. Send me the guide and emails from The Intimate Desk. Unsubscribe any time. <a href="/privacy/">Privacy Policy</a>',
  },
  newsletter: {
    redirectUrl: '/newsletter-thanks/',
    consentHtml:
      'I am 18 or over. Send me The Desk Brief. Unsubscribe any time. <a href="/privacy/">Privacy Policy</a>',
  },
  waitlist: {
    redirectUrl: '/waitlist-thanks/',
    consentHtml:
      'I am 18 or over. Tell me when The Desire Discrepancy Truce System opens. Unsubscribe any time. <a href="/privacy/">Privacy Policy</a>',
  },
};

function inferFormType(formKey: string): SubscribeFormType {
  if (formKey === 'deskBriefNewsletter') return 'newsletter';
  if (formKey.toLowerCase().includes('waitlist')) return 'waitlist';
  return 'guide';
}

interface RenderFormOptions {
  formKey: string;
  formsConfig: FormsConfig;
  buttonLabel: string;
  placeholder?: string;
  variant?: 'dark' | 'light';
  apiForm?: SubscribeFormType;
  market?: SubscribeMarket;
  redirectUrl?: string;
  consentText?: string;
  idSuffix?: string;
  disabled?: boolean;
}

export function renderBeehiivForm(opts: RenderFormOptions): string {
  const apiForm = opts.apiForm || inferFormType(opts.formKey);
  const market: SubscribeMarket = opts.market || 'africa';
  const defaults = FORM_DEFAULTS[apiForm];
  const redirectUrl = opts.redirectUrl || defaults.redirectUrl;
  const consentHtml = opts.consentText || defaults.consentHtml;
  const isDisabled = Boolean(opts.disabled);
  const isLight = opts.variant === 'light';
  const inputClass = isLight ? 'tid-input tid-input--light' : 'tid-input';
  const buttonClass = isLight ? 'pill-cta pill-cta--dark' : 'pill-cta';
  const consentClass = isLight ? 'tid-consent-check tid-consent-check--dark' : 'tid-consent-check';
  const uid = opts.idSuffix ? `${opts.formKey}-${opts.idSuffix}` : opts.formKey;
  const inputId = `email-${uid}`;
  const consentId = `consent-${uid}`;

  return `
  <form
    class="tid-form${isDisabled ? ' is-disabled' : ''}"
    method="post"
    action="/api/subscribe"
    data-tid-form
    data-api-form="${apiForm}"
    data-market="${market}"
    data-redirect-url="${redirectUrl}"${isDisabled ? '\n    data-form-disabled="true"' : ''}
    novalidate
  >
    <div class="tid-form__row">
      <label class="sr-only" for="${inputId}">Email address</label>
      <input
        id="${inputId}"
        name="email"
        type="email"
        required
        autocomplete="email"
        inputmode="email"
        class="${inputClass}"
        placeholder="${opts.placeholder || 'Your email address'}"${isDisabled ? '\n        disabled' : ''}
      />
      <button type="submit" class="${buttonClass}" disabled data-submit-btn>
        <span>${opts.buttonLabel}</span>
        <span class="pill-cta__circle">${arrowUpRightSvg}</span>
      </button>
    </div>

    <div class="tid-honeypot" aria-hidden="true">
      <label for="hp-${uid}">Leave blank</label>
      <input id="hp-${uid}" type="text" name="website" tabindex="-1" autocomplete="off" value="" />
    </div>

    <label class="${consentClass}" for="${consentId}">
      <input
        id="${consentId}"
        type="checkbox"
        name="consent"
        value="true"
        required
        data-consent-checkbox${isDisabled ? '\n        disabled' : ''}
      />
      <span>${consentHtml}</span>
    </label>
    <p class="tid-form__status" role="status" aria-live="polite" data-form-status></p>
  </form>`;
}
