import { clientFor } from '../_helpers.js';

export async function upvoteReviewHandler(argv) {
  const hr = clientFor();
  const result = argv.remove
    ? await hr.reviews.removeUpvote(argv.id)
    : await hr.reviews.upvote(argv.id);

  if (argv.json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  const verb = result.upvoted ? 'Upvoted' : 'Removed upvote from';
  console.log(`${verb} review ${argv.id} (${result.upvote_count} total).`);
}
