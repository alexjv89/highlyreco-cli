// @ts-check
/**
 * The `users` resource — read-only.
 */

/** @param {any} r @returns {any} */
const unwrap = (r) => r?.data ?? null;

/**
 * @param {ReturnType<import('../http.js').createTransport>} ctx
 */
export function buildUsers(ctx) {
  return {
    /** One page of users. Returns the `{ data, page_context }` envelope. */
    list: (params = {}) => ctx.get('/api/v1/users', { searchParams: params }),

    /** Every user, walking pagination. Returns a flat array. */
    getAll: async (params = {}) => (await ctx.getAll('/api/v1/users', { searchParams: params })).data,

    /** One user by username, or null if absent. */
    get: (username) => ctx.get(`/api/v1/users/${encodeURIComponent(username)}`).then(unwrap),

    /** One page of a user's reviews. Returns the `{ data, page_context }` envelope. */
    reviews: (username, params = {}) =>
      ctx.get(`/api/v1/users/${encodeURIComponent(username)}/reviews`, { searchParams: params }),

    /** All of a user's visible reviews, walking pagination. Returns a flat array. */
    reviewsAll: async (username, params = {}) =>
      (await ctx.getAll(`/api/v1/users/${encodeURIComponent(username)}/reviews`, { searchParams: params })).data,
  };
}
