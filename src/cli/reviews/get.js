import { clientFor } from '../_helpers.js';
import { formatField, formatDate } from '../utils/format.js';

export async function getReviewHandler(argv) {
  const hr = clientFor();
  const review = await hr.reviews.get(argv.id);

  if (argv.json) {
    console.log(JSON.stringify(review, null, 2));
    return;
  }

  if (!review) {
    console.error(`No review found for id: ${argv.id}`);
    process.exit(1);
  }

  const w = 12;
  console.log(formatField('ID', review.id, w));
  console.log(formatField('Subject', review.subject_text, w));
  console.log(formatField('Kind', review.kind, w));
  console.log(formatField('Rating', review.rating != null ? `${review.rating}/5` : null, w));
  console.log(formatField('Audience', review.audience, w));
  console.log(formatField('Reviewer', review.reviewer_username ? `@${review.reviewer_username}` : review.reviewer, w));
  console.log(formatField('Link', review.link, w));
  console.log(formatField('Created', formatDate(review.created_at), w));
  console.log('');
  console.log(review.body ?? '');
}
