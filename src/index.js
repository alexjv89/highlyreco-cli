// @ts-check
/**
 * @highlyreco/cli — the importable highlyreco client.
 *
 * Construct a client with credentials bound once, then call resource namespaces:
 *
 *   import { highlyreco } from '@highlyreco/cli';
 *   const hr = highlyreco({ api_key, api_secret });   // api_url optional
 *   const { data } = await hr.reviews.list({ kind: 'book' });
 *   const review = await hr.reviews.get(id);
 *
 * The `highlyreco` CLI builds the same client (see src/cli/_helpers.js
 * `clientFor`) and calls these same namespaces — so the CLI and the library can
 * never drift: every endpoint is defined once, in src/resources/.
 */

import { createTransport } from './http.js';
import { buildReviews } from './resources/reviews.js';
import { buildUsers } from './resources/users.js';

/**
 * @param {{ api_url?: string, api_key?: string, api_secret?: string }} credentials
 */
export function highlyreco(credentials) {
  const ctx = createTransport(credentials);
  return {
    reviews: buildReviews(ctx),
    users: buildUsers(ctx),
    /** Resolve the authed key's identity ({ id, username, name }), or null. */
    whoami: () => ctx.get('/api/v1/whoami').then((r) => r?.data ?? null),
  };
}

export {
  ApiError,
  apiGet,
  apiPost,
  apiPut,
  apiDelete,
  apiGetAll,
  buildAuthedUrl,
  createTransport,
  MAX_ALL_ROWS,
} from './http.js';
