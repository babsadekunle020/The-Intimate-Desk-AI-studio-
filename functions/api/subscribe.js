const SYSTEME_API_BASE = 'https://api.systeme.io/api';
const ALLOWED_PRODUCTION_ORIGIN = 'https://theintimatedesk.com';

const FORM_TAGS = Object.freeze({
  guide: ['guide-desire'],
  newsletter: [],
  waitlist: [],
});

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
  if (/\s/.test(normalized)) {
    return { valid: false, normalized, reason: 'email_contains_spaces' };
  }
  const parts = normalized.split('@');
  if (parts.length !== 2) {
    return { valid: false, normalized, reason: `email_must_contain_one_at_found_${parts.length - 1}` };
  }
  const [localPart, domainPart] = parts;
  if (!localPart) {
    return { valid: false, normalized, reason: 'email_missing_local_part' };
  }
  if (!domainPart || !domainPart.includes('.')) {
    return { valid: false, normalized, reason: 'email_missing_dot_after_at' };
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

async function systemeFetch(path, apiKey, options = {}) {
  return fetch(`${SYSTEME_API_BASE}${path}`, {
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
      const errBody = await res.text().catch(() => '');
      console.error('[subscribe] Failed to search contacts:', res.status, errBody);
      return null;
    }

    const data = await safeReadJson(res);
    const items = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];

    const match = items.find(
      (item) => typeof item?.email === 'string' && item.email.trim().toLowerCase() === targetEmail
    );
    if (match?.id !== undefined && match?.id !== null) {
      return match;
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

  return null;
}

async function createOrFindContact(email, apiKey) {
  const createRes = await systemeFetch('/contacts', apiKey, {
    method: 'POST',
    body: JSON.stringify({ email }),
  });

  if (createRes.ok) {
    const created = await safeReadJson(createRes);
    if (created?.id !== undefined && created?.id !== null) {
      return created;
    }
  }

  if (createRes.status === 422 || createRes.status === 409) {
    const existing = await findContactByEmail(email, apiKey);
    if (existing?.id !== undefined && existing?.id !== null) {
      return existing;
    }
  }

  const errBody = await createRes.text().catch(() => '');
  console.error('[subscribe] Failed to create or find contact:', createRes.status, errBody);
  return null;
}

async function findTagIdByName(tagName, apiKey) {
  const targetLower = tagName.toLowerCase();
  let startingAfter = null;

  for (let page = 0; page < 10; page += 1) {
    const params = new URLSearchParams({
      query: tagName,
      limit: '100',
    });
    if (startingAfter !== null) {
      params.set('startingAfter', String(startingAfter));
    }

    const res = await systemeFetch(`/tags?${params.toString()}`, apiKey, {
      method: 'GET',
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      console.error(`[subscribe] Failed to fetch tag "${tagName}":`, res.status, errBody);
      return null;
    }

    const data = await safeReadJson(res);
    const items = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];

    const exact = items.find((item) => item?.name === tagName);
    const insensitive = exact || items.find(
      (item) => typeof item?.name === 'string' && item.name.trim().toLowerCase() === targetLower
    );

    const tagId = insensitive?.id ?? insensitive?.tagId;
    if (tagId !== undefined && tagId !== null) {
      return Number(tagId);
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

  console.error(`[subscribe] Tag not found in systeme.io: "${tagName}"`);
  return null;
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

  console.error(
    `[subscribe] Failed to assign tag "${tagName}" (${tagId}) to contact ${contactId}:`,
    res.status,
    errBody
  );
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

  let payload;
  try {
    payload = await request.json();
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

  const { email, form, consent, website } = payload;

  // Honeypot: quietly succeed without contacting systeme.io
  if (website !== undefined && website !== null && String(website).trim() !== '') {
    console.error('[subscribe] Ignored request: honeypot_triggered');
    return jsonResponse({ ok: true }, 200, allowedOrigin);
  }

  if (consent !== true) {
    console.error('[subscribe] Rejected request: consent_missing_or_false');
    return jsonResponse(
      { ok: false, message: 'Please confirm you are 18 or over and agree to receive emails.' },
      400,
      allowedOrigin
    );
  }

  if (typeof form !== 'string' || !Object.prototype.hasOwnProperty.call(FORM_TAGS, form)) {
    console.error('[subscribe] Rejected request: invalid_form', { form });
    return jsonResponse(
      { ok: false, message: 'Please select a valid signup form.' },
      400,
      allowedOrigin
    );
  }

  const emailCheck = validateEmail(email);
  if (!emailCheck.valid) {
    console.error('[subscribe] Rejected request:', emailCheck.reason, { form });
    return jsonResponse(
      { ok: false, message: 'Please enter a valid email address.' },
      400,
      allowedOrigin
    );
  }

  const apiKey = env?.SYSTEME_API_KEY;
  if (!apiKey || typeof apiKey !== 'string') {
    console.error('[subscribe] Missing SYSTEME_API_KEY environment variable.');
    return jsonResponse(
      { ok: false, message: 'Subscriptions are temporarily unavailable. Please try again shortly.' },
      500,
      allowedOrigin
    );
  }

  const normalizedEmail = emailCheck.normalized;
  const tagNames = FORM_TAGS[form];

  try {
    const contact = await createOrFindContact(normalizedEmail, apiKey);
    if (!contact) {
      return jsonResponse(
        { ok: false, message: 'We could not save your email right now. Please try again shortly.' },
        502,
        allowedOrigin
      );
    }

    for (const tagName of tagNames) {
      const tagId = await findTagIdByName(tagName, apiKey);
      if (tagId === null || Number.isNaN(tagId)) {
        continue;
      }

      const assigned = await addTagToContact(contact.id, tagId, tagName, apiKey);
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
    console.error('[subscribe] Unexpected error:', error);
    return jsonResponse(
      { ok: false, message: 'Something went wrong on our side. Please try again shortly.' },
      500,
      allowedOrigin
    );
  }
}
