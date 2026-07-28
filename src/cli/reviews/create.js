import { clientFor } from '../_helpers.js';

export async function createReviewHandler(argv) {
  const hr = clientFor();
  const review = await hr.reviews.create({
    subject_text: argv.subject,
    body: argv.body,
    link: argv.link,
    kind: argv.kind,
    rating: argv.rating,
    audience: argv.audience,
  });

  if (argv.json) {
    console.log(JSON.stringify(review, null, 2));
    return;
  }

  console.log(`Created review ${review.id}: ${review.subject_text}`);
}
