const SYSTEME_API_BASE = 'https://api.systeme.io/api';
const ALLOWED_PRODUCTION_ORIGIN = 'https://theintimatedesk.com';
const MAX_BODY_BYTES = 4096;
const UPSTREAM_TIMEOUT_MS = 8000;

const MARKET_CONFIG = Object.freeze({
  africa: Object.freeze({
    apiKeyEnvName: 'SYSTEME_API_KEY',
    failOnMissingTag: true,
    formTags: Object.freeze({
      guide: Object.freeze(['guide-desire']),
      newsletter: Object.freeze([]),
      waitlist: Object.freeze([]),
    }),
  }),
  us: Object.freeze({
    apiKeyEnvName: 'SYSTEME_API_KEY_US',
    failOnMissingTag: true,
    formTags: Object.freeze({
      guide: Object.freeze(['US - BEFORE I DO GUIDE']),
      newsletter: Object.freeze([]),
      waitlist: Object.freeze([]),
    }),
  }),
});

const VALID_FORMS = Object.freeze(['guide', 'newsletter', 'waitlist']);

function jsonResponse(body, status, allowedOrigin, extraHeaders = {}) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    Vary: 'Origin',
    ...extraHeaders,
  };

  if (allowedOrigin) {
    headers['Access-Control-Allow-Origin'] = allowedOrigin;
  }

  return new Response(JSON.stringify(body), { status, headers });
}

function getAllowedOrigin(request) {
  const originHeader = request.headers.get('Origin');
  if (!originHeader) {
    return null;
  }

  let parsedOrigin;
  let parsedRequestUrl;
  try {
    parsedOrigin = new URL(originHeader);
    parsedRequestUrl = new URL(request.url);
  } catch {
    return null;
  }

  const normalizedOrigin = parsedOrigin.origin;

  if (normalizedOrigin === ALLOWED_PRODUCTION_ORIGIN) {
    return normalizedOrigin;
  }

  const isThisProjectPagesDev =
    parsedOrigin.protocol === 'https:' &&
    parsedOrigin.hostname.endsWith('.pages.dev') &&
    parsedOrigin.hostname === parsedRequestUrl.hostname;

  if (isThisProjectPagesDev) {
    return normalizedOrigin;
  }

  return null;
}

function validateEmail(value) {
  if (typeof value !== 'string') {
    return { valid: false, normalized: '', reason: 'email_not_a_string' };
  }
  const normalized = value.trim().toLowerCase();
  if (normalized.length === 0) {
    return { valid: false, normalized, reason: 'email_empty' };
  }
  if (normalized.length > 254) {
    return { valid: false, normalized, reason: 'email_too_long' };
  }
  if (/[\s\x00-\x1f\x7f]/.test(normalized)) {
    return { valid: false, normalized, reason: 'email_contains_invalid_chars' };
  }
  const parts = normalized.split('@');
  if (parts.length !== 2) {
    return { valid: false, normalized, reason: `email_must_contain_one_at_found_${parts.length - 1}` };
  }
  const [localPart, domainPart] = parts;
  if (!localPart || localPart.length > 64) {
    return { valid: false, normalized, reason: 'email_invalid_local_part' };
  }
  if (localPart.startsWith('.') || localPart.endsWith('.') || localPart.includes('..')) {
    return { valid: false, normalized, reason: 'email_invalid_local_dots' };
  }
  if (!domainPart || !domainPart.includes('.') || domainPart.startsWith('.') || domainPart.endsWith('.') || domainPart.includes('..')) {
    return { valid: false, normalized, reason: 'email_invalid_domain' };
  }
  const domainLabels = domainPart.split('.');
  const tld = domainLabels[domainLabels.length - 1];
  const labelsValid = domainLabels.every(
    (label) => label.length > 0 && label.length <= 63 && !label.startsWith('-') && !label.endsWith('-')
  );
  if (!labelsValid || !/^[a-z]{2,}$/.test(tld)) {
    return { valid: false, normalized, reason: 'email_invalid_domain' };
  }
  return { valid: true, normalized, reason: null };
}

async function safeReadJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function fetchWithTimeout(url, options = {}, timeoutMs = UPSTREAM_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function verifyTurnstileIfConfigured(token, request, env) {
  const secret = env?.TURNSTILE_SECRET_KEY;
  if (!secret || typeof secret !== 'string' || secret.trim() === '') {
    return { ok: true };
  }
  if (typeof token !== 'string' || token.trim() === '') {
    return { ok: false, reason: 'turnstile_token_missing' };
  }
  const formBody = new URLSearchParams({
    secret: secret.trim(),
    response: token.trim(),
  });
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) {
    formBody.set('remoteip', ip);
  }
  const res = await fetchWithTimeout('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formBody.toString(),
  });
  const data = await safeReadJson(res);
  if (!res.ok || !data?.success) {
    return { ok: false, reason: 'turnstile_verification_failed' };
  }
  return { ok: true };
}

async function systemeFetch(path, apiKey, options = {}) {
  return fetchWithTimeout(`${SYSTEME_API_BASE}${path}`, {
    ...options,
    headers: {
      'X-API-Key': apiKey,
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    },
  });
}

async function findContactByEmail(email, apiKey) {
  const targetEmail = email.toLowerCase();
  let startingAfter = null;

  for (let page = 0; page < 10; page += 1) {
    const params = new URLSearchParams({
      email: targetEmail,
      limit: '100',
    });
    if (startingAfter !== null) {
      params.set('startingAfter', String(startingAfter));
    }

    const res = await systemeFetch(`/contacts?${params.toString()}`, apiKey, {
      method: 'GET',
    });

    if (!res.ok) {
      console.error('[subscribe] Failed to search contacts:', { status: res.status });
      return { contact: null, upstreamStatus: res.status };
    }

    const data = await safeReadJson(res);
    const items = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];

    const match = items.find(
      (item) => typeof item?.email === 'string' && item.email.trim().toLowerCase() === targetEmail
    );
    if (match?.id !== undefined && match?.id !== null) {
      return { contact: match, upstreamStatus: null };
    }

    if (!data?.hasMore || items.length === 0) {
      break;
    }

    const lastItem = items[items.length - 1];
    if (lastItem?.id === undefined || lastItem?.id === null || lastItem.id === startingAfter) {
      break;
    }
    startingAfter = lastItem.id;
  }

  return { contact: null, upstreamStatus: null };
}

async function createOrFindContact(email, apiKey) {
  const createRes = await systemeFetch('/contacts', apiKey, {
    method: 'POST',
    body: JSON.stringify({ email }),
  });

  if (createRes.ok) {
    const created = await safeReadJson(createRes);
    if (created?.id !== undefined && created?.id !== null) {
      return { contact: created, upstreamStatus: null };
    }
  }

  if (createRes.status === 422 || createRes.status === 409) {
    const lookup = await findContactByEmail(email, apiKey);
    if (lookup.contact?.id !== undefined && lookup.contact?.id !== null) {
      return { contact: lookup.contact, upstreamStatus: null };
    }
    if (lookup.upstreamStatus !== null) {
      return { contact: null, upstreamStatus: lookup.upstreamStatus };
    }
  }

  console.error('[subscribe] Failed to create or find contact:', { status: createRes.status });
  return { contact: null, upstreamStatus: createRes.status };
}

async function searchTagsPages(tagName, apiKey, useQueryFilter) {
  const targetLower = tagName.toLowerCase();
  let startingAfter = null;

  for (let page = 0; page < 10; page += 1) {
    const params = new URLSearchParams({ limit: '100' });
    if (useQueryFilter) {
      params.set('query', tagName);
    }
    if (startingAfter !== null) {
      params.set('startingAfter', String(startingAfter));
    }

    const res = await systemeFetch(`/tags?${params.toString()}`, apiKey, {
      method: 'GET',
    });

    if (!res.ok) {
      console.error('[subscribe] Failed to fetch tag:', {
        tagName,
        useQueryFilter,
        status: res.status,
      });
      return { tagId: null, requestFailed: true, upstreamStatus: res.status };
    }

    const data = await safeReadJson(res);
    const items = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];

    const exact = items.find((item) => item?.name === tagName);
    const insensitive =
      exact ||
      items.find(
        (item) => typeof item?.name === 'string' && item.name.trim().toLowerCase() === targetLower
      );

    const tagId = insensitive?.id ?? insensitive?.tagId;
    if (tagId !== undefined && tagId !== null) {
      return { tagId: Number(tagId), requestFailed: false, upstreamStatus: null };
    }

    if (!data?.hasMore || items.length === 0) {
      break;
    }

    const lastItem = items[items.length - 1];
    const lastId = lastItem?.id ?? lastItem?.tagId;
    if (lastId === undefined || lastId === null || lastId === startingAfter) {
      break;
    }
    startingAfter = lastId;
  }

  return { tagId: null, requestFailed: false, upstreamStatus: null };
}

async function findTagIdByName(tagName, apiKey, market) {
  const filtered = await searchTagsPages(tagName, apiKey, true);
  if (filtered.tagId !== null && !Number.isNaN(filtered.tagId)) {
    return { tagId: filtered.tagId, requestFailed: false, upstreamStatus: null };
  }
  if (filtered.upstreamStatus === 401 || filtered.upstreamStatus === 403) {
    return { tagId: null, requestFailed: true, upstreamStatus: filtered.upstreamStatus };
  }

  // Fallback without ?query= in case Systeme.io filters spaces/hyphens strictly on tag names
  const unfiltered = await searchTagsPages(tagName, apiKey, false);
  if (unfiltered.tagId !== null && !Number.isNaN(unfiltered.tagId)) {
    return { tagId: unfiltered.tagId, requestFailed: false, upstreamStatus: null };
  }

  if (unfiltered.requestFailed) {
    return { tagId: null, requestFailed: true, upstreamStatus: unfiltered.upstreamStatus };
  }

  console.error('[subscribe] Tag not found in systeme.io:', { market, tagName });
  return { tagId: null, requestFailed: false, upstreamStatus: null };
}

async function addTagToContact(contactId, tagId, tagName, apiKey) {
  const res = await systemeFetch(`/contacts/${encodeURIComponent(String(contactId))}/tags`, apiKey, {
    method: 'POST',
    body: JSON.stringify({ tagId: Number(tagId) }),
  });

  if (res.ok || res.status === 204) {
    return true;
  }

  const errBody = await res.text().catch(() => '');
  if ((res.status === 409 || res.status === 422) && /already/i.test(errBody)) {
    return true;
  }

  console.error('[subscribe] Failed to assign tag:', {
    tagName,
    tagId,
    status: res.status,
  });
  return false;
}

export async function onRequest(context) {
  const { request, env } = context;

  if (request.method !== 'POST') {
    console.error('[subscribe] Rejected request: method_not_allowed', { method: request.method });
    return jsonResponse(
      { ok: false, message: 'Method not allowed.' },
      405,
      null,
      { Allow: 'POST' }
    );
  }

  const allowedOrigin = getAllowedOrigin(request);
  if (!allowedOrigin) {
    console.error('[subscribe] Rejected request: disallowed_origin', {
      origin: request.headers.get('Origin') || '(missing)',
    });
    return jsonResponse(
      { ok: false, message: 'This request origin is not allowed.' },
      403,
      null
    );
  }

  const contentLengthHeader = request.headers.get('Content-Length');
  if (contentLengthHeader) {
    const contentLength = Number(contentLengthHeader);
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      console.error('[subscribe] Rejected request: payload_too_large', { bytes: contentLength });
      return jsonResponse(
        { ok: false, message: 'Request payload is too large.' },
        413,
        allowedOrigin
      );
    }
  }

  let rawBody;
  try {
    rawBody = await request.text();
  } catch {
    console.error('[subscribe] Rejected request: unreadable_body');
    return jsonResponse(
      { ok: false, message: 'Please submit valid JSON data.' },
      400,
      allowedOrigin
    );
  }

  if (rawBody.length > MAX_BODY_BYTES) {
    console.error('[subscribe] Rejected request: payload_too_large', { bytes: rawBody.length });
    return jsonResponse(
      { ok: false, message: 'Request payload is too large.' },
      413,
      allowedOrigin
    );
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    console.error('[subscribe] Rejected request: invalid_json');
    return jsonResponse(
      { ok: false, message: 'Please submit valid JSON data.' },
      400,
      allowedOrigin
    );
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    console.error('[subscribe] Rejected request: payload_not_object');
    return jsonResponse(
      { ok: false, message: 'Please submit valid JSON data.' },
      400,
      allowedOrigin
    );
  }

  const { email, form, market: rawMarket, consent, website, turnstileToken } = payload;

  // Honeypot: quietly succeed without contacting systeme.io
  if (website !== undefined && website !== null && String(website).trim() !== '') {
    console.error('[subscribe] Ignored request: honeypot_triggered');
    return jsonResponse({ ok: true }, 200, allowedOrigin);
  }

  try {
    const turnstileCheck = await verifyTurnstileIfConfigured(turnstileToken, request, env);
    if (!turnstileCheck.ok) {
      console.error('[subscribe] Rejected request:', turnstileCheck.reason);
      return jsonResponse(
        { ok: false, message: 'Verification failed. Please refresh and try again.' },
        403,
        allowedOrigin
      );
    }
  } catch {
    console.error('[subscribe] Rejected request: turnstile_network_error');
    return jsonResponse(
      { ok: false, message: 'Verification is temporarily unavailable. Please try again shortly.' },
      502,
      allowedOrigin
    );
  }

  if (consent !== true) {
    console.error('[subscribe] Rejected request: consent_missing_or_false');
    return jsonResponse(
      { ok: false, message: 'Please confirm you are 18 or over and agree to receive emails.' },
      400,
      allowedOrigin
    );
  }

  if (typeof form !== 'string' || !VALID_FORMS.includes(form)) {
    console.error('[subscribe] Rejected request: invalid_form');
    return jsonResponse(
      { ok: false, message: 'Please select a valid signup form.' },
      400,
      allowedOrigin
    );
  }

  // Treat an omitted/empty market as "africa" so legacy forms keep working.
  // Reject any non-string or unknown market value with 400 and never fall back between keys.
  let market = 'africa';
  if (rawMarket !== undefined && rawMarket !== null) {
    if (typeof rawMarket !== 'string') {
      console.error('[subscribe] Rejected request: invalid_market_type');
      return jsonResponse(
        { ok: false, message: 'Please select a valid region (africa or us).' },
        400,
        allowedOrigin
      );
    }
    const normalizedMarket = rawMarket.trim().toLowerCase();
    if (normalizedMarket !== '') {
      if (!Object.prototype.hasOwnProperty.call(MARKET_CONFIG, normalizedMarket)) {
        console.error('[subscribe] Rejected request: invalid_market');
        return jsonResponse(
          { ok: false, message: 'Please select a valid region (africa or us).' },
          400,
          allowedOrigin
        );
      }
      market = normalizedMarket;
    }
  }

  const emailCheck = validateEmail(email);
  if (!emailCheck.valid) {
    console.error('[subscribe] Rejected request:', emailCheck.reason, { form, market });
    return jsonResponse(
      { ok: false, message: 'Please enter a valid email address.' },
      400,
      allowedOrigin
    );
  }

  const marketConfig = MARKET_CONFIG[market];
  const apiKey = env?.[marketConfig.apiKeyEnvName];
  if (!apiKey || typeof apiKey !== 'string' || apiKey.trim() === '') {
    console.error('[subscribe] Missing API key environment variable:', {
      market,
      envVar: marketConfig.apiKeyEnvName,
    });
    return jsonResponse(
      { ok: false, message: 'Subscriptions are temporarily unavailable. Please try again shortly.' },
      500,
      allowedOrigin
    );
  }

  const normalizedEmail = emailCheck.normalized;
  const tagNames = marketConfig.formTags[form];

  try {
    const { contact, upstreamStatus: contactStatus } = await createOrFindContact(
      normalizedEmail,
      apiKey
    );
    if (!contact) {
      const authRejected = contactStatus === 401 || contactStatus === 403;
      if (authRejected) {
        console.error('[subscribe] Upstream rejected API key for market:', {
          market,
          envVar: marketConfig.apiKeyEnvName,
          status: contactStatus,
        });
      }
      return jsonResponse(
        {
          ok: false,
          message: authRejected
            ? 'Subscriptions for this region are currently unavailable. Please try again later.'
            : 'We could not save your email right now. Please try again shortly.',
        },
        502,
        allowedOrigin
      );
    }

    for (const tagName of tagNames) {
      const tagResult = await findTagIdByName(tagName, apiKey, market);
      const authRejected = tagResult.upstreamStatus === 401 || tagResult.upstreamStatus === 403;
      if (authRejected) {
        console.error('[subscribe] Upstream rejected API key during tag lookup:', {
          market,
          envVar: marketConfig.apiKeyEnvName,
          status: tagResult.upstreamStatus,
        });
        return jsonResponse(
          {
            ok: false,
            message: 'Subscriptions for this region are currently unavailable. Please try again later.',
          },
          502,
          allowedOrigin
        );
      }

      if (tagResult.tagId === null || Number.isNaN(tagResult.tagId)) {
        if (marketConfig.failOnMissingTag) {
          console.error('[subscribe] Required tag missing or lookup failed for market:', {
            market,
            tagName,
            requestFailed: tagResult.requestFailed,
            status: tagResult.upstreamStatus,
          });
          return jsonResponse(
            {
              ok: false,
              message: 'We could not finish your signup right now. Please try again later or contact support.',
            },
            502,
            allowedOrigin
          );
        }
        continue;
      }

      const assigned = await addTagToContact(contact.id, tagResult.tagId, tagName, apiKey);
      if (!assigned) {
        return jsonResponse(
          {
            ok: false,
            message: 'We could not finish your signup right now. Please try again later or contact support.',
          },
          502,
          allowedOrigin
        );
      }
    }

    return jsonResponse({ ok: true }, 200, allowedOrigin);
  } catch (error) {
    console.error('[subscribe] Unexpected error:', { name: error?.name || 'Error' });
    return jsonResponse(
      { ok: false, message: 'Something went wrong on our side. Please try again shortly.' },
      500,
      allowedOrigin
    );
  }
}
