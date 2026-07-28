import { clientFor } from '../_helpers.js';
import { formatField, formatDate } from '../utils/format.js';

export async function getUserHandler(argv) {
  const hr = clientFor();
  const user = await hr.users.get(argv.username);

  if (argv.json) {
    console.log(JSON.stringify(user, null, 2));
    return;
  }

  if (!user) {
    console.error(`No user found: ${argv.username}`);
    process.exit(1);
  }

  const w = 12;
  console.log(formatField('Username', `@${user.username}`, w));
  console.log(formatField('Name', user.name, w));
  console.log(formatField('Description', user.description, w));
  console.log(formatField('Joined', formatDate(user.created_at), w));
}
