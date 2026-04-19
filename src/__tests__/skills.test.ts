import { describe, it, expect } from 'vitest';
import { loadAllSkills, loadSkill, searchSkills, validateSkill } from '../core/registry.js';
import { loadAllBundles, loadBundle } from '../core/bundles.js';
import { loadAllWorkflows } from '../core/workflows.js';
import { formatSkillForAdapter } from '../adapters/index.js';
import { runSkill } from '../core/engine.js';

describe('Skill registry', () => {
  it('loads all 20 skills', async () => {
    const skills = await loadAllSkills();
    expect(skills.length).toBeGreaterThanOrEqual(20);
  });

  it('every skill passes schema validation', async () => {
    const skills = await loadAllSkills();
    for (const skill of skills) {
      const { valid, errors } = validateSkill(skill);
      if (!valid) {
        throw new Error(`Skill ${skill.id} failed validation: ${errors.join(', ')}`);
      }
      expect(valid).toBe(true);
    }
  });

  it('every skill has unique ID', async () => {
    const skills = await loadAllSkills();
    const ids = skills.map((s) => s.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it('loads a specific skill by ID', async () => {
    const skill = await loadSkill('debugging.root-cause-analysis');
    expect(skill.id).toBe('debugging.root-cause-analysis');
    expect(skill.instructions.length).toBeGreaterThan(0);
  });

  it('searches skills by keyword', async () => {
    const results = await searchSkills('react');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].tags).toContain('react');
  });

  it('throws clear error for missing skill', async () => {
    await expect(loadSkill('nonexistent.skill')).rejects.toThrow(/not found/);
  });
});

describe('Bundles', () => {
  it('loads all 5 bundles', async () => {
    const bundles = await loadAllBundles();
    expect(bundles.length).toBe(5);
  });

  it('every bundle has at least one resolvable skill', async () => {
    const bundles = await loadAllBundles();
    for (const bundle of bundles) {
      const { skills } = await loadBundle(bundle.id);
      expect(skills.length).toBeGreaterThan(0);
    }
  });
});

describe('Workflows', () => {
  it('loads all 3 workflows', async () => {
    const workflows = await loadAllWorkflows();
    expect(workflows.length).toBe(3);
  });

  it('every workflow step references a loadable skill', async () => {
    const workflows = await loadAllWorkflows();
    for (const workflow of workflows) {
      for (const step of workflow.steps) {
        await expect(loadSkill(step.skill_id)).resolves.toBeDefined();
      }
    }
  });
});

describe('Adapters', () => {
  it('formats skills for Claude with XML tags', async () => {
    const skill = await loadSkill('core.thinking.structured-reasoning');
    const output = formatSkillForAdapter('claude', skill, { problem: 'test' });
    expect(output).toContain('<skill');
    expect(output).toContain('<instructions>');
    expect(output).toContain('<self_check>');
  });

  it('formats skills for Cursor with MDC frontmatter', async () => {
    const skill = await loadSkill('core.thinking.structured-reasoning');
    const output = formatSkillForAdapter('cursor', skill, {});
    expect(output).toMatch(/^---/);
    expect(output).toContain('description:');
  });

  it('formats skills for Gemini with numbered steps', async () => {
    const skill = await loadSkill('core.thinking.structured-reasoning');
    const output = formatSkillForAdapter('gemini', skill, {});
    expect(output).toContain('STEP-BY-STEP INSTRUCTIONS');
    expect(output).toContain('HARD CONSTRAINTS');
  });
});

describe('Execution engine', () => {
  it('runs a skill with valid input', async () => {
    const result = await runSkill(
      'debugging.root-cause-analysis',
      { bug_description: 'test bug', expected: 'no bug' },
      'claude',
    );
    expect(result.success).toBe(true);
    expect(result.output.length).toBeGreaterThan(0);
    expect(result.validation.passed).toBe(true);
  });

  it('fails gracefully with missing required input', async () => {
    const result = await runSkill('debugging.root-cause-analysis', {}, 'claude');
    expect(result.success).toBe(false);
    expect(result.output).toContain('Missing required input');
  });
});

describe('Validator', () => {
  it('rejects skill missing required fields', () => {
    const { valid, errors } = validateSkill({ id: 'test' });
    expect(valid).toBe(false);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('rejects invalid skill ID format', () => {
    const { valid, errors } = validateSkill({
      id: 'Invalid ID With Spaces',
      name: 'Test',
      description: 'Test',
      category: 'core',
      tags: [],
      instructions: ['a', 'b'],
      constraints: ['a'],
      output_format: 'x',
      self_check: ['a'],
      version: '1.0.0',
    });
    expect(valid).toBe(false);
    expect(errors.some((e) => e.includes('lowercase'))).toBe(true);
  });
});
