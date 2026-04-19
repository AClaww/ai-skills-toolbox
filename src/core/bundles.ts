import { readFile, readdir } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';
import { loadSkill } from './registry.js';
import type { Bundle, Skill } from './types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

export function getBundlesDir(): string {
  return join(__dirname, '..', '..', 'bundles');
}

/**
 * Load a bundle by ID, resolving all referenced skill IDs.
 */
export async function loadBundle(bundleId: string): Promise<{ bundle: Bundle; skills: Skill[] }> {
  const bundlesDir = getBundlesDir();
  const filePath = join(bundlesDir, `${bundleId}.json`);

  if (!existsSync(filePath)) {
    throw new Error(`Bundle not found: "${bundleId}". Run "astra list --bundles" to see available bundles.`);
  }

  const raw = await readFile(filePath, 'utf-8');
  const bundle = JSON.parse(raw) as Bundle;

  const skills: Skill[] = [];
  const missing: string[] = [];

  for (const skillId of bundle.skills) {
    try {
      skills.push(await loadSkill(skillId));
    } catch {
      missing.push(skillId);
    }
  }

  if (missing.length > 0) {
    console.warn(
      `Warning: ${missing.length} skill(s) referenced in bundle "${bundleId}" were not found: ${missing.join(', ')}`,
    );
  }

  return { bundle, skills };
}

/**
 * Load all available bundles.
 */
export async function loadAllBundles(): Promise<Bundle[]> {
  const bundlesDir = getBundlesDir();
  if (!existsSync(bundlesDir)) return [];

  const entries = await readdir(bundlesDir);
  const bundles: Bundle[] = [];

  for (const file of entries) {
    if (!file.endsWith('.json')) continue;
    try {
      const raw = await readFile(join(bundlesDir, file), 'utf-8');
      const bundle = JSON.parse(raw) as Bundle;
      if (bundle.id && bundle.name) {
        bundles.push(bundle);
      }
    } catch {
      // skip malformed files
    }
  }

  return bundles;
}
