/**
 * CLI entry point — three-level command tree:
 *
 *   highlyreco <resource> <action> [target] [options]
 *
 * Credentials come from ~/.highlyreco/config.yml; `config` manages them.
 */

import yargs from 'yargs';

import { setProfileOverride } from './config-store.js';
import { safe, localOptions } from './_helpers.js';
import { buildConfigSubcommands } from './config/index.js';
import { buildReviewsSubcommands } from './reviews/index.js';
import { buildUsersSubcommands } from './users/index.js';
import { whoamiHandler } from './whoami.js';

export function run(argv) {
  return yargs(argv)
    .scriptName('highlyreco')
    .usage('$0 <resource> <action> [target] [options]')
    .option('profile', {
      describe: 'Use credentials from a specific configured profile (overrides current)',
      type: 'string',
    })
    .middleware((argv) => {
      if (argv.profile) setProfileOverride(argv.profile);
    })
    .command('config <resource>', 'Manage credential profiles', buildConfigSubcommands)
    .command('reviews <action>', 'Create and read recommendations', buildReviewsSubcommands)
    .command('users <action>', 'Browse people', buildUsersSubcommands)
    .command(
      'whoami',
      'Show the account the current key belongs to',
      (y) => localOptions(y).option('json', { describe: 'Output raw JSON', type: 'boolean' }),
      safe(whoamiHandler),
    )
    .demandCommand(1, 'Specify a resource. Try `highlyreco --help`.')
    .strict()
    .help()
    .alias('h', 'help')
    .version()
    .alias('v', 'version')
    // Global options (inherited by every command) render under their own
    // heading; each command's own options stay under "Options:", shown first
    // via localOptions() in the command builders.
    .group(['profile', 'help', 'version'], 'Global Options:')
    .parse();
}
