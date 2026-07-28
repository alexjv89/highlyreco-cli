import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

let store;
let dir;

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'hrc-'));
  process.env.HIGHLYRECO_CONFIG_DIR = dir;
  // Import after setting the env so the store picks up the temp config dir.
  store = await import('../src/cli/config-store.js');
});

afterAll(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe('config-store', () => {
  it('adds and resolves a profile', () => {
    store.addProfile('alex', { api_url: 'https://highlyreco.com', api_key: 'hrk_x', api_secret: 's1' });
    const creds = store.resolveCredentials();
    expect(creds.name).toBe('alex');
    expect(creds.api_key).toBe('hrk_x');
  });

  it('makes the first profile current', () => {
    expect(store.listProfiles().current).toBe('alex');
  });

  it('never leaks secrets in listProfiles', () => {
    const { profiles } = store.listProfiles();
    expect(profiles[0]).not.toHaveProperty('api_key');
    expect(profiles[0]).not.toHaveProperty('api_secret');
  });

  it('honours --profile override over current', () => {
    store.addProfile('test', { api_url: 'http://localhost:3010', api_key: 'hrk_y', api_secret: 's2' });
    store.useProfile('test');
    expect(store.resolveCredentials().name).toBe('test');

    store.setProfileOverride('alex');
    expect(store.resolveCredentials().name).toBe('alex');
    store.setProfileOverride(null);
    expect(store.resolveCredentials().name).toBe('test');
  });

  it('repoints current when the current profile is removed', () => {
    store.removeProfile('test');
    expect(store.listProfiles().current).toBe('alex');
  });

  it('throws a helpful error when nothing is configured', () => {
    store.removeProfile('alex');
    expect(() => store.resolveCredentials()).toThrow(/No highlyreco profile selected/);
  });
});
