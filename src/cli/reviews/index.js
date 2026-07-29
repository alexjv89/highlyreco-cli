/**
 * Subtree builder for `highlyreco reviews <action>`.
 */

import { safe, paginationOptions, localOptions } from '../_helpers.js';
import { listReviewsHandler } from './list.js';
import { getReviewHandler } from './get.js';
import { createReviewHandler } from './create.js';
import { updateReviewHandler } from './update.js';
import { deleteReviewHandler } from './delete.js';
import { upvoteReviewHandler } from './upvote.js';
import { bookmarkReviewHandler } from './bookmark.js';

const KINDS = [
  'book', 'film', 'podcast', 'dish', 'restaurant',
  'product', 'company', 'place', 'tool', 'idea', 'other',
];
const AUDIENCES = ['public', 'shared', 'private'];

function reviewFieldOptions(yargs) {
  return localOptions(yargs)
    .option('body', { describe: 'Your take (why it\'s worth attention)', type: 'string' })
    .option('link', { describe: 'Canonical http(s) URL for the thing', type: 'string' })
    .option('kind', { describe: 'What kind of thing', type: 'string', choices: KINDS })
    .option('rating', { describe: 'Rating 1–5', type: 'number' })
    .option('audience', { describe: 'Who can see it', type: 'string', choices: AUDIENCES })
    .option('json', { describe: 'Output raw JSON', type: 'boolean' });
}

export function buildReviewsSubcommands(yargs) {
  return yargs
    .usage('$0 reviews <action> [options]')
    .command(
      'list',
      'List reviews visible to you (newest first)',
      (y) =>
        paginationOptions(y)
          .option('kind', { describe: 'Filter by kind', type: 'string', choices: KINDS })
          .option('audience', { describe: 'Filter by audience', type: 'string', choices: AUDIENCES })
          .option('min-rating', { describe: 'Only reviews rated at least this (1–5)', type: 'number' })
          .option('reviewer', { describe: 'Filter by reviewer username', type: 'string' })
          .option('link', { describe: 'Filter by exact link', type: 'string' })
          .option('format', { describe: 'Output format', type: 'string', choices: ['table', 'json', 'csv'] }),
      safe(listReviewsHandler),
    )
    .command(
      'get <id>',
      'Show a single review',
      (y) =>
        localOptions(y.positional('id', { describe: 'Review id', type: 'string' }))
          .option('json', { describe: 'Output raw JSON', type: 'boolean' }),
      safe(getReviewHandler),
    )
    .command(
      'create <subject>',
      'Create a review',
      (y) =>
        reviewFieldOptions(y.positional('subject', { describe: 'What you\'re reviewing', type: 'string' }))
          .demandOption('body', 'Provide --body (your take)'),
      safe(createReviewHandler),
    )
    .command(
      'update <id>',
      'Update a review you authored (only passed flags change)',
      (y) =>
        reviewFieldOptions(y.positional('id', { describe: 'Review id', type: 'string' }))
          .option('subject', { describe: 'What you\'re reviewing', type: 'string' }),
      safe(updateReviewHandler),
    )
    .command(
      'delete <id>',
      'Delete a review you authored',
      (y) =>
        localOptions(y.positional('id', { describe: 'Review id', type: 'string' }))
          .option('yes', { describe: 'Skip confirmation', type: 'boolean', alias: 'y' }),
      safe(deleteReviewHandler),
    )
    .command(
      'upvote <id>',
      'Upvote a review (--remove to undo)',
      (y) =>
        localOptions(y.positional('id', { describe: 'Review id', type: 'string' }))
          .option('remove', { describe: 'Remove your upvote instead', type: 'boolean' })
          .option('json', { describe: 'Output raw JSON', type: 'boolean' }),
      safe(upvoteReviewHandler),
    )
    .command(
      'bookmark <id>',
      'Bookmark a review privately (--remove to undo)',
      (y) =>
        localOptions(y.positional('id', { describe: 'Review id', type: 'string' }))
          .option('remove', { describe: 'Remove your bookmark instead', type: 'boolean' })
          .option('json', { describe: 'Output raw JSON', type: 'boolean' }),
      safe(bookmarkReviewHandler),
    )
    .demandCommand(1, 'Specify an action: list, get, create, update, delete, upvote, bookmark');
}
