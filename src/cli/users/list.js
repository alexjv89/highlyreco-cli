import { clientFor } from '../_helpers.js';
import { formatTable, formatPaginationHint, truncate } from '../utils/format.js';

const HEADERS = ['USERNAME', 'NAME', 'DESCRIPTION'];

export async function listUsersHandler(argv) {
  const hr = clientFor();
  const result = await hr.users.list({ page: argv.page, limit: argv.limit });
  const users = result?.data ?? [];

  if (argv.json) {
    console.log(JSON.stringify({ data: users }, null, 2));
    return;
  }

  if (users.length === 0) {
    console.log('(no users)');
    return;
  }

  const rows = users.map((u) => [`@${u.username}`, truncate(u.name, 28), truncate(u.description, 44)]);
  console.log(formatTable(HEADERS, rows));
  const hint = formatPaginationHint(result?.page_context);
  if (hint) console.log(`\n${hint}`);
}
