import { clientFor } from '../_helpers.js';
import { formatTable, formatPaginationHint, truncate } from '../utils/format.js';

const HEADERS = ['ID', 'KIND', 'RATING', 'SUBJECT'];

export async function userReviewsHandler(argv) {
  const hr = clientFor();
  const result = await hr.users.reviews(argv.username, { page: argv.page, limit: argv.limit });
  const reviews = result?.data ?? [];

  if (argv.json) {
    console.log(JSON.stringify({ data: reviews }, null, 2));
    return;
  }

  if (reviews.length === 0) {
    console.log(`(@${argv.username} has no reviews visible to you)`);
    return;
  }

  const rows = reviews.map((r) => [
    String(r.id ?? ''),
    r.kind ?? '',
    r.rating != null ? `${r.rating}/5` : '',
    truncate(r.subject_text, 50),
  ]);
  console.log(formatTable(HEADERS, rows, { align: ['left', 'left', 'right', 'left'] }));
  const hint = formatPaginationHint(result?.page_context);
  if (hint) console.log(`\n${hint}`);
}
