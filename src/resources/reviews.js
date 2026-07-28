// @ts-check
/**
 * The `reviews` resource — every review endpoint, defined once.
 *
 * Single-record ops return the unwrapped record; `list` returns the raw
 * `{ data, page_context }` envelope; `getAll` returns a flat array.
 */

/** @param {any} r @returns {any} */
const unwrap = (r) => r?.data ?? null;

/**
 * @param {ReturnType<import('../http.js').createTransport>} ctx
 */
export function buildReviews(ctx) {
  return {
    /** One page of reviews. Returns the `{ data, page_context }` envelope. */
    list: (params = {}) => ctx.get('/api/v1/reviews', { searchParams: params }),

    /** Every visible review, walking pagination. Returns a flat array. */
    getAll: async (params = {}) => (await ctx.getAll('/api/v1/reviews', { searchParams: params })).data,

    /** One review by id, or null if absent/not visible. */
    get: (id) => ctx.get(`/api/v1/reviews/${encodeURIComponent(id)}`).then(unwrap),

    /** Create a review. Returns the created record. */
    create: (data) => ctx.post('/api/v1/reviews', data).then(unwrap),

    /** Update review fields (PUT, only provided fields change). Returns the updated record. */
    update: (id, data) => ctx.put(`/api/v1/reviews/${encodeURIComponent(id)}`, data).then(unwrap),

    /** Delete a review you authored (204, no body). */
    delete: (id) => ctx.delete(`/api/v1/reviews/${encodeURIComponent(id)}`),

    /** Upvote / remove upvote. Returns `{ upvoted, upvote_count }`. */
    upvote: (id) => ctx.post(`/api/v1/reviews/${encodeURIComponent(id)}/upvote`).then(unwrap),
    removeUpvote: (id) => ctx.delete(`/api/v1/reviews/${encodeURIComponent(id)}/upvote`).then(unwrap),

    /** Bookmark / remove bookmark. Returns `{ bookmarked }`. */
    bookmark: (id) => ctx.post(`/api/v1/reviews/${encodeURIComponent(id)}/bookmark`).then(unwrap),
    removeBookmark: (id) => ctx.delete(`/api/v1/reviews/${encodeURIComponent(id)}/bookmark`).then(unwrap),
  };
}
