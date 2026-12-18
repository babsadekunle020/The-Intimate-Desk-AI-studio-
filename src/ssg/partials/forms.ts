import type { FormsConfig } from '../contentLoader';
import { arrowUpRightSvg } from './icons';

interface RenderFormOptions {
  formKey: string;
  formsConfig: FormsConfig;
  buttonLabel: string;
  placeholder?: string;
  variant?: 'dark' | 'light';
  consentText: string;
}

export function renderBeehiivForm(opts: RenderFormOptions): string {
  const entry = opts.formsConfig.forms[opts.formKey];
  const isLight = opts.variant === 'light';
  const inputClass = isLight ? 'tid-input tid-input--light' : 'tid-input';
  const buttonClass = isLight ? 'pill-cta pill-cta--dark' : 'pill-cta';
  const consentClass = isLight ? 'tid-form__consent tid-form__consent--dark' : 'tid-form__consent';
  const inputId = `email-${opts.formKey}`;

  if (opts.formsConfig.mode === 'embed') {
    return `
    <div
      class="tid-form"
      data-tid-form-mode="embed"
      data-beehiiv-embed
      data-form-id="${entry.formId}"
      data-embed-url="${opts.formsConfig.embed.embedScriptUrlPlaceholder}"
    >
      <p class="${consentClass}">Newsletter embed placeholder (${entry.formId}).</p>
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
      <button type="submit" class="${buttonClass}">
        <span>${opts.buttonLabel}</span>
        <span class="pill-cta__circle">${arrowUpRightSvg}</span>
      </button>
    </div>

    <div class="tid-honeypot" aria-hidden="true">
      <label for="hp-${opts.formKey}">Leave blank</label>
      <input id="hp-${opts.formKey}" type="text" name="website" tabindex="-1" autocomplete="off" />
    </div>

    <input type="hidden" name="form_id" value="${entry.formId}" />
    <input type="hidden" name="source" value="${entry.source}" />
    <input type="hidden" name="gap_number" value="${entry.gapNumber}" />
    <input type="hidden" name="beehiiv_tag" value="${entry.beehiivTag}" />
    <input type="hidden" name="utm_source" value="" data-utm="utm_source" />
    <input type="hidden" name="utm_medium" value="" data-utm="utm_medium" />
    <input type="hidden" name="utm_campaign" value="" data-utm="utm_campaign" />

    <p class="${consentClass}">${opts.consentText}</p>
    <p class="tid-form__status" role="status" aria-live="polite" data-form-status></p>
  </form>`;
}
