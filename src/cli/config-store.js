// @ts-check
/**
 * CLI credential store — reads/writes ~/.highlyreco/config.yml (mode 0600) and
 * resolves which credentials the current command uses.
 *
 * Path is home-dir based (os.homedir()) for multi-OS support; not XDG. Override
 * the whole dir with HIGHLYRECO_CONFIG_DIR.
 *
 * CLI-only: the importable client (src/index.js) never imports this. CLI
 * handlers call resolveCredentials() and pass the result to client functions as
 * the `credentials` override.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import yaml from 'js-yaml';

const CONFIG_DIR = process.env.HIGHLYRECO_CONFIG_DIR || join(homedir(), '.highlyreco');
const CONFIG_PATH = join(CONFIG_DIR, 'config.yml');

let profileOverride = null;

/** Set by the `--profile <name>` global flag (yargs middleware). Beats current_profile. */
export function setProfileOverride(name) {
  profileOverride = name;
}

export function loadConfig() {
  if (existsSync(CONFIG_PATH)) {
    const cfg = /** @type {any} */ (yaml.load(readFileSync(CONFIG_PATH, 'utf8'))) || {};
    return { current_profile: cfg.current_profile ?? null, profiles: cfg.profiles ?? {} };
  }
  return { current_profile: null, profiles: {} };
}

export function saveConfig(cfg) {
  mkdirSync(CONFIG_DIR, { recursive: true });
  writeFileSync(CONFIG_PATH, yaml.dump(cfg), { mode: 0o600 });
}

export function addProfile(name, { api_url, api_key, api_secret }) {
  const cfg = loadConfig();
  cfg.profiles[name] = { api_url, api_key, api_secret };
  if (!cfg.current_profile) cfg.current_profile = name;
  saveConfig(cfg);
  return cfg;
}

export function removeProfile(name) {
  const cfg = loadConfig();
  if (!cfg.profiles[name]) throw new Error(`No profile named '${name}'.`);
  delete cfg.profiles[name];
  if (cfg.current_profile === name) cfg.current_profile = Object.keys(cfg.profiles)[0] ?? null;
  saveConfig(cfg);
  return cfg;
}

export function useProfile(name) {
  const cfg = loadConfig();
  if (!cfg.profiles[name]) throw new Error(`No profile named '${name}'. Run \`highlyreco config profiles add ${name}\`.`);
  cfg.current_profile = name;
  saveConfig(cfg);
  return cfg;
}

/** Absolute path to the config file (shown in the `profiles list` footer). */
export function configPath() {
  return CONFIG_PATH;
}

/**
 * Profiles for display: current profile name, config path, and one row per
 * profile with non-secret metadata only. Secrets are never included.
 */
export function listProfiles() {
  const cfg = loadConfig();
  const profiles = Object.entries(cfg.profiles).map(([name, p]) => ({
    name,
    current: name === cfg.current_profile,
    api_url: p.api_url,
    user_id: p.user_id,
    username: p.username,
    display_name: p.display_name,
  }));
  return { current: cfg.current_profile, path: CONFIG_PATH, profiles };
}

/** Raw credentials for a named profile (for identity refresh). */
export function getProfileCredentials(name) {
  const cfg = loadConfig();
  const p = cfg.profiles[name];
  if (!p) throw new Error(`No profile named '${name}'.`);
  return { api_url: p.api_url, api_key: p.api_key, api_secret: p.api_secret };
}

/**
 * Merge server-resolved identity ({ id, username, name }) into a stored profile
 * as non-secret metadata. Leaves credentials untouched.
 */
/**
 * @param {string} name
 * @param {{ id?: number, username?: string, name?: string }} [identity]
 */
export function setProfileIdentity(name, identity = {}) {
  const { id, username, name: displayName } = identity;
  const cfg = loadConfig();
  if (!cfg.profiles[name]) throw new Error(`No profile named '${name}'.`);
  cfg.profiles[name] = { ...cfg.profiles[name], user_id: id, username, display_name: displayName };
  saveConfig(cfg);
  return cfg.profiles[name];
}

/**
 * Resolve credentials for the current command.
 * Precedence: `--profile` override > config `current_profile`. The CLI does not
 * read env credentials — an env var that silently overrode the active profile
 * would be a footgun.
 * @returns {{ api_url: string, api_key: string, api_secret: string, name: string, source: string, user_id?: number, username?: string, display_name?: string }}
 */
export function resolveCredentials() {
  const cfg = loadConfig();

  if (profileOverride) {
    const p = cfg.profiles[profileOverride];
    if (!p) throw new Error(`Profile '${profileOverride}' is not configured. Run \`highlyreco config profiles add ${profileOverride}\`.`);
    return { ...p, name: profileOverride, source: `profile '${profileOverride}'` };
  }

  if (cfg.current_profile && cfg.profiles[cfg.current_profile]) {
    return { ...cfg.profiles[cfg.current_profile], name: cfg.current_profile, source: `profile '${cfg.current_profile}'` };
  }

  throw new Error(
    'No highlyreco profile selected. Run `highlyreco config profiles add <name>`, then `highlyreco config profiles use <name>` (or pass --profile <name>).',
  );
}

/**
 * Non-secret description of the identity the CLI would use right now. Returns
 * null when nothing is configured. Powers `profiles current`.
 */
export function describeCurrent() {
  let creds;
  try {
    creds = resolveCredentials();
  } catch {
    return null;
  }
  const { api_key, api_secret, ...rest } = creds;
  return rest;
}
