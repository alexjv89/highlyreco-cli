import { describeCurrent } from '../config-store.js';

export async function currentConfigHandler(argv) {
  const cur = describeCurrent();

  if (argv.json) {
    console.log(JSON.stringify(cur, null, 2));
    return;
  }

  if (!cur) {
    console.log('(no active profile — run `highlyreco config profiles add <name>`)');
    return;
  }

  const lines = [`Source:    ${cur.source}`, `Profile:   ${cur.name}`];
  if (cur.username) lines.push(`Account:   @${cur.username}${cur.display_name ? ` (${cur.display_name})` : ''}`);
  lines.push(`API URL:   ${cur.api_url}`);
  console.log(lines.join('\n'));
}
