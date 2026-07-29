import { safe, localOptions } from '../_helpers.js';
import { addConfigHandler } from './add.js';
import { listConfigHandler } from './list.js';
import { useConfigHandler } from './use.js';
import { removeConfigHandler } from './remove.js';
import { refreshConfigHandler } from './refresh.js';
import { currentConfigHandler } from './current.js';

/**
 * A "profile" is a named set of credentials. `config` is a namespace, not the
 * object: `highlyreco config profiles <action>`.
 */
function buildProfilesSubcommands(yargs) {
  return yargs
    .usage('$0 config profiles <action> [options]')
    .command(
      'list',
      'List profiles (current marked with *)',
      (y) => localOptions(y).option('json', { describe: 'Output raw JSON', type: 'boolean' }),
      safe(listConfigHandler),
    )
    .command(
      ['current', 'whoami'],
      'Show the active profile + resolution source',
      (y) => localOptions(y).option('json', { describe: 'Output raw JSON', type: 'boolean' }),
      safe(currentConfigHandler),
    )
    .command(
      'add <name>',
      "Add or update a profile's highlyreco credentials",
      (y) =>
        localOptions(y.positional('name', { describe: 'Profile name', type: 'string' }))
          .option('api-url', { describe: 'API base URL (origin only)', type: 'string' })
          .option('api-key', { describe: 'API key', type: 'string', demandOption: true })
          .option('api-secret', { describe: 'API secret', type: 'string', demandOption: true }),
      safe(addConfigHandler),
    )
    .command(
      'use <name>',
      'Set the current profile',
      (y) => y.positional('name', { describe: 'Profile name', type: 'string' }),
      safe(useConfigHandler),
    )
    .command(
      ['remove <name>', 'rm <name>'],
      'Remove a profile',
      (y) => y.positional('name', { describe: 'Profile name', type: 'string' }),
      safe(removeConfigHandler),
    )
    .command(
      'refresh [name]',
      "Refresh a profile's identity from the server (--all for every profile)",
      (y) =>
        localOptions(y.positional('name', { describe: 'Profile name (omit with --all)', type: 'string' }))
          .option('all', { describe: 'Refresh every profile', type: 'boolean' }),
      safe(refreshConfigHandler),
    )
    .demandCommand(1, 'Specify an action: list, current, add, use, remove, refresh');
}

export function buildConfigSubcommands(yargs) {
  return yargs
    .usage('$0 config <resource> <action> [options]')
    .command('profiles', 'Manage credential profiles', buildProfilesSubcommands)
    .demandCommand(1, 'Specify a resource: profiles');
}
