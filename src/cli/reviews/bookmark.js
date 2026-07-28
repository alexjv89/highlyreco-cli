import { clientFor } from '../_helpers.js';

export async function bookmarkReviewHandler(argv) {
  const hr = clientFor();
  const result = argv.remove
    ? await hr.reviews.removeBookmark(argv.id)
    : await hr.reviews.bookmark(argv.id);

  if (argv.json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  console.log(result.bookmarked ? `Bookmarked review ${argv.id}.` : `Removed bookmark from review ${argv.id}.`);
}
