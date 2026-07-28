import { clientFor } from '../_helpers.js';

export async function updateReviewHandler(argv) {
  const hr = clientFor();

  // Only send flags the user actually passed.
  const patch = {};
  if (argv.subject !== undefined) patch.subject_text = argv.subject;
  if (argv.body !== undefined) patch.body = argv.body;
  if (argv.link !== undefined) patch.link = argv.link;
  if (argv.kind !== undefined) patch.kind = argv.kind;
  if (argv.rating !== undefined) patch.rating = argv.rating;
  if (argv.audience !== undefined) patch.audience = argv.audience;

  if (Object.keys(patch).length === 0) {
    throw new Error('Nothing to update. Pass at least one of --subject, --body, --link, --kind, --rating, --audience.');
  }

  const review = await hr.reviews.update(argv.id, patch);

  if (argv.json) {
    console.log(JSON.stringify(review, null, 2));
    return;
  }

  console.log(`Updated review ${review.id}.`);
}
