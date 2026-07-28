import { highlyreco } from '../../index.js';
import { getProfileCredentials, setProfileIdentity } from '../config-store.js';

/**
 * Resolve a profile's server-side identity (whoami) and cache it as non-secret
 * metadata. Never throws: on failure (offline, bad key) it warns on stderr and
 * leaves the profile unchanged — so adding credentials never depends on a
 * network round-trip.
 * @returns {Promise<boolean>} whether identity was resolved and stored.
 */
export async function refreshIdentity(name) {
  try {
    const me = await highlyreco(getProfileCredentials(name)).whoami();
    if (!me?.username) {
      console.error(`(could not resolve identity for '${name}': empty response)`);
      return false;
    }
    setProfileIdentity(name, me);
    return true;
  } catch (err) {
    console.error(`(could not resolve identity for '${name}': ${err.message})`);
    return false;
  }
}
