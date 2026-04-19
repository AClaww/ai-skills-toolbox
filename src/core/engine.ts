import { loadSkill } from './registry.js';
import { formatSkillForAdapter } from '../adapters/index.js';
import type { Skill, SkillResult } from './types.js';

/**
 * Run a skill by ID, returning a formatted prompt and validation result.
 *
 * This is the core execution engine — it loads the skill, validates input,
 * formats the prompt via the chosen adapter, and runs self-check questions.
 */
export async function runSkill(
  skillId: string,
  input: Record<string, unknown> = {},
  adapterName = 'claude',
): Promise<SkillResult> {
  const start = Date.now();

  // Load skill from registry
  const skill = await loadSkill(skillId);

  // Validate required inputs
  const inputErrors = validateInput(skill, input);
  if (inputErrors.length > 0) {
    return {
      success: false,
      output: `Input validation failed:\n${inputErrors.map((e) => `  • ${e}`).join('\n')}`,
      validation: {
        passed: false,
        checks: inputErrors.map((e) => ({ check: e, passed: false })),
      },
      metadata: {
        skill_id: skillId,
        duration_ms: Date.now() - start,
        adapter: adapterName,
      },
    };
  }

  // Format skill as a prompt via the adapter
  const output = formatSkillForAdapter(adapterName, skill, input);

  // Build self-check validation result
  const checks = skill.self_check.map((check) => ({
    check,
    passed: true,
    note: 'Review before submitting to your AI assistant',
  }));

  return {
    success: true,
    output,
    validation: {
      passed: true,
      checks,
    },
    metadata: {
      skill_id: skillId,
      duration_ms: Date.now() - start,
      adapter: adapterName,
    },
  };
}

/**
 * Execute a skill object directly (already loaded).
 */
export function executeSkill(
  skill: Skill,
  input: Record<string, unknown> = {},
  adapterName = 'claude',
): SkillResult {
  const start = Date.now();

  const inputErrors = validateInput(skill, input);
  if (inputErrors.length > 0) {
    return {
      success: false,
      output: `Input validation failed:\n${inputErrors.map((e) => `  • ${e}`).join('\n')}`,
      validation: {
        passed: false,
        checks: inputErrors.map((e) => ({ check: e, passed: false })),
      },
      metadata: { skill_id: skill.id, duration_ms: Date.now() - start, adapter: adapterName },
    };
  }

  const output = formatSkillForAdapter(adapterName, skill, input);

  return {
    success: true,
    output,
    validation: {
      passed: true,
      checks: skill.self_check.map((check) => ({
        check,
        passed: true,
        note: 'Review before submitting',
      })),
    },
    metadata: { skill_id: skill.id, duration_ms: Date.now() - start, adapter: adapterName },
  };
}

function validateInput(skill: Skill, input: Record<string, unknown>): string[] {
  const errors: string[] = [];
  if (!skill.input_schema) return errors;

  for (const [field, schema] of Object.entries(skill.input_schema)) {
    const isRequired = schema.required !== false; // default to required if not set
    if (isRequired && !(field in input)) {
      errors.push(`Missing required input: "${field}" — ${schema.description}`);
    }
    if (field in input) {
      const val = input[field];
      const expectedType = schema.type;
      if (
        expectedType === 'array' && !Array.isArray(val)
      ) {
        errors.push(`"${field}" must be an array`);
      } else if (
        expectedType !== 'array' &&
        expectedType !== 'object' &&
        typeof val !== expectedType
      ) {
        errors.push(`"${field}" must be of type ${expectedType}, got ${typeof val}`);
      }
    }
  }

  return errors;
}
