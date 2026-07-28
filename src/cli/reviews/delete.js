import { clientFor, confirm } from '../_helpers.js';

export async function deleteReviewHandler(argv) {
  if (!argv.yes) {
    const ok = await confirm(`Delete review ${argv.id}? This can't be undone.`);
    if (!ok) {
      console.error('Aborted.');
      return;
    }
  }

  const hr = clientFor();
  await hr.reviews.delete(argv.id);
  console.log(`Deleted review ${argv.id}.`);
}
