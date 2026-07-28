import { clientFor } from './_helpers.js';
import { formatField } from './utils/format.js';

export async function whoamiHandler(argv) {
  const hr = clientFor();
  const me = await hr.whoami();

  if (argv.json) {
    console.log(JSON.stringify(me, null, 2));
    return;
  }

  if (!me) {
    console.log('(could not resolve identity)');
    return;
  }

  console.log(formatField('ID', me.id, 10));
  console.log(formatField('Username', me.username, 10));
  console.log(formatField('Name', me.name, 10));
}
