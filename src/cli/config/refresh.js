import { listProfiles } from '../config-store.js';
import { refreshIdentity } from './_identity.js';

export async function refreshConfigHandler(argv) {
  if (argv.all) {
    const { profiles } = listProfiles();
    if (profiles.length === 0) {
      console.log('(no profiles to refresh)');
      return;
    }
    for (const p of profiles) {
      if (await refreshIdentity(p.name)) console.log(`Refreshed '${p.name}'.`);
    }
    return;
  }

  if (!argv.name) {
    throw new Error('Specify a profile name, or pass --all.');
  }
  if (await refreshIdentity(argv.name)) {
    console.log(`Refreshed '${argv.name}'.`);
  }
}
