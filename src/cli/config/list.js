import { listProfiles } from '../config-store.js';
import { formatTable } from '../utils/format.js';

export async function listConfigHandler(argv) {
  const { current, path, profiles } = listProfiles();

  if (argv.json) {
    console.log(JSON.stringify({ current, profiles }, null, 2));
    return;
  }

  if (profiles.length === 0) {
    console.log('(no profiles — run `highlyreco config profiles add <name>`)');
    return;
  }

  const headers = ['', 'NAME', 'USERNAME', 'API URL'];
  const rows = profiles.map((p) => [
    p.current ? '*' : ' ',
    p.name,
    p.username ?? '',
    p.api_url ?? '',
  ]);

  console.log(formatTable(headers, rows));
  console.log(`\n(* = current)  config: ${path}`);
}
