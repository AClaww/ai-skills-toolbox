import { readFile, readdir } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';
import type { Skill } from './types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Get the path to the bundled skills directory shipped with the package.
 */
export function getSkillsDir(): string {
  // From dist/core/ go up two levels to package root, then into skills/
  return join(__dirname, '..', '..', 'skills');
}

/**
 * Load a skill by ID from the skills directory.
 * ID format: "category.name" (e.g. "core.anti-hallucination")
 * Also supports "category.subcategory.name" (e.g. "core.reliability.anti-hallucination")
 */
export async function loadSkill(id: string): Promise<Skill> {
  const skillsDir = getSkillsDir();

  // Try several path conventions
  const parts = id.split('.');
  const candidates: string[] = [
    // category/name.json
    join(skillsDir, parts[0], parts.slice(1).join('-') + '.json'),
    // category/rest-joined.json
    join(skillsDir, parts[0], parts.slice(1).join('.') + '.json'),
    // flat: id.json
    join(skillsDir, id + '.json'),
    // id with dots replaced by slashes
    join(skillsDir, ...parts) + '.json',
  ];

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      const raw = await readFile(candidate, 'utf-8');
      return JSON.parse(raw) as Skill;
    }
  }

  // Scan all skills for a matching id field
  const all = await loadAllSkills();
  const match = all.find((s) => s.id === id);
  if (match) return match;

  throw new Error(
    `Skill not found: "${id}". Run "astra list" to see available skills.`,
  );
}

/**
 * Recursively load every skill JSON file under the skills directory.
 */
export async function loadAllSkills(): Promise<Skill[]> {
  const skillsDir = getSkillsDir();
  const skills: Skill[] = [];

  async function scanDir(dir: string): Promise<void> {
    if (!existsSync(dir)) return;
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        await scanDir(fullPath);
      } else if (entry.name.endsWith('.json')) {
        try {
          const raw = await readFile(fullPath, 'utf-8');
          const parsed = JSON.parse(raw) as Skill;
          if (parsed.id && parsed.name) {
            skills.push(parsed);
          }
        } catch {
          // skip malformed files silently
        }
      }
    }
  }

  await scanDir(skillsDir);
  return skills;
}

/**
 * Search skills by query string.
 * Matches against id, name, description, tags, and category.
 * Returns results sorted by relevance score descending.
 */
export async function searchSkills(query: string, limit = 20): Promise<Skill[]> {
  const all = await loadAllSkills();
  const q = query.toLowerCase().trim();
  if (!q) return all.slice(0, limit);

  const terms = q.split(/\s+/);

  const scored = all.map((skill) => {
    let score = 0;
    const targets = [
      { text: skill.id, weight: 10 },
      { text: skill.name, weight: 8 },
      { text: skill.description, weight: 5 },
      { text: skill.category, weight: 4 },
      { text: skill.tags.join(' '), weight: 6 },
    ];

    for (const term of terms) {
      for (const { text, weight } of targets) {
        if (text.toLowerCase().includes(term)) score += weight;
      }
    }

    return { skill, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.skill);
}

/**
 * Validate a skill object against required schema fields.
 */
export function validateSkill(data: unknown): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (typeof data !== 'object' || data === null) {
    return { valid: false, errors: ['Skill must be a JSON object'] };
  }

  const skill = data as Record<string, unknown>;

  const required = [
    'id',
    'name',
    'description',
    'category',
    'tags',
    'instructions',
    'constraints',
    'output_format',
    'self_check',
    'version',
  ];

  for (const field of required) {
    if (!(field in skill) || skill[field] === undefined || skill[field] === null) {
      errors.push(`Missing required field: "${field}"`);
    }
  }

  if (typeof skill.id === 'string' && !/^[a-z0-9][a-z0-9.-]*[a-z0-9]$/.test(skill.id)) {
    errors.push('Skill ID must be lowercase alphanumeric with dots and hyphens (e.g. "core.anti-hallucination")');
  }

  if (Array.isArray(skill.instructions) && skill.instructions.length < 2) {
    errors.push('Skills must have at least 2 instructions');
  }

  if (Array.isArray(skill.constraints) && skill.constraints.length < 1) {
    errors.push('Skills must have at least 1 constraint');
  }

  if (Array.isArray(skill.self_check) && skill.self_check.length < 1) {
    errors.push('Skills must have at least 1 self-check question');
  }

  const validCategories = ['core', 'frontend', 'backend', 'devops', 'debugging', 'ai-safety'];
  if (typeof skill.category === 'string' && !validCategories.includes(skill.category)) {
    errors.push(
      `Invalid category "${skill.category}". Valid: ${validCategories.join(', ')}`,
    );
  }

  return { valid: errors.length === 0, errors };
}
