/**
 * Subtree builder for `highlyreco users <action>`.
 */

import { safe, paginationOptions, localOptions } from '../_helpers.js';
import { listUsersHandler } from './list.js';
import { getUserHandler } from './get.js';
import { userReviewsHandler } from './reviews.js';

export function buildUsersSubcommands(yargs) {
  return yargs
    .usage('$0 users <action> [options]')
    .command(
      'list',
      'List people on highlyreco',
      (y) => paginationOptions(y),
      safe(listUsersHandler),
    )
    .command(
      'get <username>',
      'Show a user by username',
      (y) =>
        localOptions(y.positional('username', { describe: 'Username', type: 'string' }))
          .option('json', { describe: 'Output raw JSON', type: 'boolean' }),
      safe(getUserHandler),
    )
    .command(
      'reviews <username>',
      "List a user's reviews visible to you",
      (y) =>
        paginationOptions(y.positional('username', { describe: 'Username', type: 'string' })),
      safe(userReviewsHandler),
    )
    .demandCommand(1, 'Specify an action: list, get, reviews');
}
