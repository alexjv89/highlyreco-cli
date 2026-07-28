// @ts-check
/**
 * highlyreco API transport.
 *
 * PURE: credentials come from the `credentials` argument only — this module
 * never reads `process.env` or the CLI config file. Callers resolve creds their
 * own way (the CLI from its config profiles) and inject them.
 *
 * Base URL is origin-only (e.g. https://highlyreco.com); the `/api/v1` prefix is
 * carried in the paths passed by the resource layer.
 */

/**
 * Row ceiling for auto-paginated fetches (`apiGetAll` / `ctx.getAll`). Exported
 * so the CLI can flag a truncated bulk result.
 */
export const MAX_ALL_ROWS = 15000;

export class ApiError extends Error {
  /**
   * @param {string} message
   * @param {{ code?: string, status?: number }} [opts]
   */
  constructor(message, { code, status } = {}) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

/** Origin the client talks to when the caller doesn't supply `api_url`. */
export const DEFAULT_API_URL = 'https://highlyreco.com';

/**
 * Resolve credentials from the explicit argument only.
 * @param {{ api_url?: string, api_key?: string, api_secret?: string }} credentials
 * @returns {{ api_url: string, api_key: string, api_secret: string }}
 */
function resolveCreds(credentials) {
  const api_url = credentials?.api_url ?? DEFAULT_API_URL;
  const api_key = credentials?.api_key;
  const api_secret = credentials?.api_secret;
  if (!api_key || !api_secret) {
    throw new ApiError(
      'Missing highlyreco credentials: pass { api_key, api_secret } to highlyreco() ' +
        `(api_url optional, defaults to ${DEFAULT_API_URL}).`,
      { code: 'NO_CREDENTIALS' },
    );
  }
  return { api_url, api_key, api_secret };
}

function buildUrl(baseUrl, path, searchParams) {
  const base = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/';
  const url = new URL(path.replace(/^\//, ''), base);
  if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url;
}

/**
 * @param {string} method
 * @param {string} path
 * @param {any} [body]
 * @param {{ credentials?: any, searchParams?: object }} [options]
 */
async function apiRequest(method, path, body, { credentials, searchParams } = {}) {
  const creds = resolveCreds(credentials);
  const url = buildUrl(creds.api_url, path, searchParams);

  const headers = {
    'api-key': creds.api_key,
    'api-secret': creds.api_secret,
    accept: 'application/json',
  };
  const init = { method, headers };
  if (body !== undefined) {
    headers['content-type'] = 'application/json';
    init.body = JSON.stringify(body);
  }

  const response = await fetch(url, init);
  const text = await response.text();

  let respBody = null;
  if (text) {
    try {
      respBody = JSON.parse(text);
    } catch {
      throw new ApiError(
        `Invalid JSON response (status ${response.status}): ${text.slice(0, 200)}`,
        { code: 'INVALID_RESPONSE', status: response.status },
      );
    }
  }

  if (!response.ok) {
    const code = respBody?.error?.code || 'HTTP_ERROR';
    const message = respBody?.error?.message || `${response.status} ${response.statusText}`;
    throw new ApiError(message, { code, status: response.status });
  }

  return respBody;
}

export function apiGet(path, options) {
  return apiRequest('GET', path, undefined, options);
}

export function apiPost(path, body, options) {
  return apiRequest('POST', path, body ?? {}, options);
}

export function apiPut(path, body, options) {
  return apiRequest('PUT', path, body ?? {}, options);
}

export function apiDelete(path, options) {
  return apiRequest('DELETE', path, undefined, options);
}

/**
 * Build the fully-resolved request URL (no credentials embedded).
 * @param {string} path
 * @param {{ credentials?: any, searchParams?: object }} [options]
 */
export function buildAuthedUrl(path, { credentials, searchParams } = {}) {
  const creds = resolveCreds(credentials);
  return buildUrl(creds.api_url, path, searchParams);
}

/**
 * Auto-paginating GET. Walks `page_context.has_more`, concatenating each page's
 * `data` array. Caps at `maxRows` and reports `truncated`.
 * @returns {Promise<{ data: any[], page_context: object|null, truncated: boolean }>}
 */
export async function apiGetAll(path, options = {}, { maxRows = MAX_ALL_ROWS, pageSize = 500 } = {}) {
  const baseParams = { ...(options.searchParams ?? {}) };
  delete baseParams.page;
  delete baseParams.limit;

  const all = [];
  let page = 1;
  let pageContext = null;
  let truncated = false;

  while (true) {
    const result = await apiGet(path, {
      ...options,
      searchParams: { ...baseParams, page, limit: pageSize },
    });
    const rows = result?.data ?? [];
    pageContext = result?.page_context ?? null;

    if (all.length + rows.length > maxRows) {
      all.push(...rows.slice(0, maxRows - all.length));
      truncated = true;
      break;
    }
    all.push(...rows);

    if (!pageContext?.has_more) break;
    page++;
  }

  return { data: all, page_context: pageContext, truncated };
}

/**
 * Bind credentials once and return a transport whose methods no longer take a
 * `credentials` argument — the seam the resource layer builds on.
 * @param {{ api_url?: string, api_key?: string, api_secret?: string }} [credentials]
 */
export function createTransport(credentials) {
  return {
    get: (path, options) => apiGet(path, { ...options, credentials }),
    post: (path, body, options) => apiPost(path, body, { ...options, credentials }),
    put: (path, body, options) => apiPut(path, body, { ...options, credentials }),
    delete: (path, options) => apiDelete(path, { ...options, credentials }),
    getAll: (path, options, pageOpts) => apiGetAll(path, { ...options, credentials }, pageOpts),
    buildUrl: (path, options) => buildAuthedUrl(path, { ...options, credentials }),
  };
}
