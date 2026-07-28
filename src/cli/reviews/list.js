// @ts-check
import { clientFor } from '../_helpers.js';
import { formatTable, formatCsv, formatPaginationHint, truncate } from '../utils/format.js';

const HEADERS = ['ID', 'KIND', 'RATING', 'SUBJECT', 'REVIEWER'];
const CSV_HEADERS = ['id', 'kind', 'rating', 'audience', 'subject_text', 'reviewer_username', 'link', 'created_at'];

function buildSearchParams(argv) {
  return {
    kind: argv.kind,
    audience: argv.audience,
    min_rating: argv.minRating,
    reviewer: argv.reviewer,
    link: argv.link,
  };
}

function toRow(r) {
  return [
    String(r.id ?? ''),
    r.kind ?? '',
    r.rating != null ? `${r.rating}/5` : '',
    truncate(r.subject_text, 44),
    r.reviewer_username ? `@${r.reviewer_username}` : '',
  ];
}

export async function listReviewsHandler(argv) {
  const hr = clientFor();
  const format = argv.format ?? (argv.json ? 'json' : 'table');

  if (format === 'json' || format === 'csv') {
    const reviews = await hr.reviews.getAll(buildSearchParams(argv));
    if (format === 'json') {
      console.log(JSON.stringify({ data: reviews }, null, 2));
    } else {
      const rows = reviews.map((r) => [
        r.id, r.kind, r.rating, r.audience, r.subject_text, r.reviewer_username, r.link, r.created_at,
      ]);
      console.log(formatCsv(CSV_HEADERS, rows));
    }
    return;
  }

  const result = await hr.reviews.list({
    page: argv.page,
    limit: argv.limit,
    ...buildSearchParams(argv),
  });
  const reviews = result?.data ?? [];

  if (reviews.length === 0) {
    console.log('(no reviews)');
    return;
  }

  console.log(formatTable(HEADERS, reviews.map(toRow), { align: ['left', 'left', 'right', 'left', 'left'] }));
  const hint = formatPaginationHint(result?.page_context);
  if (hint) console.log(`\n${hint}`);
}
