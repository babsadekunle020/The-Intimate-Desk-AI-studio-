import type { FormsConfig } from '../contentLoader';
import { arrowUpRightSvg } from './icons';

interface RenderFormOptions {
  formKey: string;
  formsConfig: FormsConfig;
  buttonLabel: string;
  placeholder?: string;
  variant?: 'dark' | 'light';
  consentText?: string;
  idSuffix?: string;
}

export function renderBeehiivForm(opts: RenderFormOptions): string {
  const entry = opts.formsConfig.forms[opts.formKey] || opts.formsConfig.forms.guidesWaitlist;
  const isLight = opts.variant === 'light';
  const inputClass = isLight ? 'tid-input tid-input--light' : 'tid-input';
  const buttonClass = isLight ? 'pill-cta pill-cta--dark' : 'pill-cta';
  const consentClass = isLight ? 'tid-consent-check tid-consent-check--dark' : 'tid-consent-check';
  const uid = opts.idSuffix ? `${opts.formKey}-${opts.idSuffix}` : opts.formKey;
  const inputId = `email-${uid}`;
  const consentId = `consent-${uid}`;

  if (opts.formsConfig.mode === 'embed') {
    return `
    <div
      class="tid-form"
      data-tid-form-mode="embed"
      data-beehiiv-embed
      data-form-id="${entry.formId}"
      data-embed-url="${opts.formsConfig.embed.embedScriptUrlPlaceholder}"
    >
      <p class="tid-form__consent${isLight ? ' tid-form__consent--dark' : ''}">Newsletter embed placeholder (${entry.formId}).</p>
    </div>`;
  }

  return `
  <form
    class="tid-form"
    method="post"
    action="${opts.formsConfig.mode === 'native' ? opts.formsConfig.native.endpoint : entry.subscribeUrl}"
    data-tid-form
    data-form-mode="${opts.formsConfig.mode}"
    data-form-id="${entry.formId}"
    data-subscribe-url="${entry.subscribeUrl}"
    data-thank-you-url="${opts.formsConfig.link.thankYouPath}"
    data-native-endpoint="${opts.formsConfig.native.endpoint}"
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
        placeholder="${opts.placeholder || 'Your email address'}"
      />
      <button type="submit" class="${buttonClass}" disabled data-submit-btn>
        <span>${opts.buttonLabel}</span>
        <span class="pill-cta__circle">${arrowUpRightSvg}</span>
      </button>
    </div>

    <div class="tid-honeypot" aria-hidden="true">
      <label for="hp-${uid}">Leave blank</label>
      <input id="hp-${uid}" type="text" name="website" tabindex="-1" autocomplete="off" />
    </div>

    <input type="hidden" name="form_id" value="${entry.formId}" />
    <input type="hidden" name="source" value="${entry.source}" />
    <input type="hidden" name="gap_number" value="${entry.gapNumber}" />
    <input type="hidden" name="beehiiv_tag" value="${entry.beehiivTag}" />
    <input type="hidden" name="interest" value="" data-waitlist-interest />
    <input type="hidden" name="utm_source" value="" data-utm="utm_source" />
    <input type="hidden" name="utm_medium" value="" data-utm="utm_medium" />
    <input type="hidden" name="utm_campaign" value="" data-utm="utm_campaign" />

    <label class="${consentClass}" for="${consentId}">
      <input
        id="${consentId}"
        type="checkbox"
        name="consent"
        value="yes"
        required
        data-consent-checkbox
      />
      <span>I am 18 or over. Send me the guide and a short series of follow-up emails. I can unsubscribe at any time. <a href="/privacy/">Privacy Policy</a></span>
    </label>
    <p class="tid-form__status" role="status" aria-live="polite" data-form-status></p>
  </form>`;
}
