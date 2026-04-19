import { writeFile, mkdir, readFile, appendFile } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import type { Skill } from '../core/types.js';

// ─── Claude Adapter ───────────────────────────────────────────────────────────

function formatForClaude(skill: Skill, input: Record<string, unknown>): string {
  const lines: string[] = [];

  lines.push(`<skill id="${skill.id}" name="${skill.name}">`);
  lines.push(`<description>${skill.description}</description>`);
  lines.push('');

  lines.push('<instructions>');
  skill.instructions.forEach((step) => lines.push(step));
  lines.push('</instructions>');
  lines.push('');

  lines.push('<constraints>');
  skill.constraints.forEach((c) => lines.push(`- ${c}`));
  lines.push('</constraints>');
  lines.push('');

  if (Object.keys(input).length > 0) {
    lines.push('<input>');
    for (const [key, val] of Object.entries(input)) {
      const display = typeof val === 'string' ? val : JSON.stringify(val, null, 2);
      lines.push(`<${key}>${display}</${key}>`);
    }
    lines.push('</input>');
    lines.push('');
  }

  lines.push(`<output_format>${skill.output_format}</output_format>`);
  lines.push('');

  lines.push('<self_check>');
  lines.push('Before finalizing your response, verify:');
  skill.self_check.forEach((q) => lines.push(`- ${q}`));
  lines.push('</self_check>');
  lines.push('</skill>');

  return lines.join('\n');
}

async function installClaude(projectDir: string): Promise<void> {
  const claudeMdPath = join(projectDir, 'CLAUDE.md');
  const astNotice = `\n\n## AI Skills Toolbox\n\nThis project uses [AI Skills Toolbox](https://github.com/AClaww/ai-skills-toolbox). Skills are in \`.ast/skills/\`.\nRun \`ast list\` to see available skills. Run \`ast run <skill-id>\` to get a formatted prompt.\n`;

  if (existsSync(claudeMdPath)) {
    const existing = await readFile(claudeMdPath, 'utf-8');
    if (!existing.includes('AI Skills Toolbox')) {
      await appendFile(claudeMdPath, astNotice);
    }
  } else {
    await writeFile(claudeMdPath, `# CLAUDE.md${astNotice}`);
  }

  const claudeDir = join(projectDir, '.claude');
  if (!existsSync(claudeDir)) {
    await mkdir(claudeDir, { recursive: true });
  }
}

// ─── Cursor Adapter ───────────────────────────────────────────────────────────

function formatForCursor(skill: Skill, input: Record<string, unknown>): string {
  const lines: string[] = [];

  // MDC frontmatter
  lines.push('---');
  lines.push(`description: ${skill.name} — ${skill.description}`);
  lines.push(`alwaysApply: false`);
  lines.push(`tags: [${skill.tags.map((t) => `"${t}"`).join(', ')}]`);
  lines.push('---');
  lines.push('');

  lines.push(`# ${skill.name}`);
  lines.push('');
  lines.push(`> ${skill.description}`);
  lines.push('');

  lines.push('## Instructions');
  lines.push('');
  skill.instructions.forEach((step, i) => lines.push(`${i + 1}. ${step}`));
  lines.push('');

  lines.push('## Constraints');
  lines.push('');
  skill.constraints.forEach((c) => lines.push(`- ${c}`));
  lines.push('');

  if (Object.keys(input).length > 0) {
    lines.push('## Input Context');
    lines.push('');
    for (const [key, val] of Object.entries(input)) {
      const display = typeof val === 'string' ? val : JSON.stringify(val, null, 2);
      lines.push(`**${key}**: ${display}`);
    }
    lines.push('');
  }

  lines.push('## Expected Output');
  lines.push('');
  lines.push(skill.output_format);
  lines.push('');

  lines.push('## Self-Check (verify before finalizing)');
  lines.push('');
  skill.self_check.forEach((q) => lines.push(`- [ ] ${q}`));

  return lines.join('\n');
}

async function installCursor(projectDir: string): Promise<void> {
  const rulesDir = join(projectDir, '.cursor', 'rules');
  if (!existsSync(rulesDir)) {
    await mkdir(rulesDir, { recursive: true });
  }

  // Write a starter meta-rule pointing to AST skills
  const metaRule = `---
description: AI Skills Toolbox integration — structured skills for reliable AI coding
alwaysApply: true
---

# AI Skills Toolbox

This project uses [AI Skills Toolbox](https://github.com/AClaww/ai-skills-toolbox) for structured AI reliability.

Skills are installed in \`.ast/skills/\`. Run \`ast list\` to see all available skills.
Run \`ast run <skill-id> --adapter cursor\` to get a skill formatted for Cursor rules.

## Active Skill Categories
- **core** — anti-hallucination, structured reasoning, verification loops
- **frontend** — React debugging, CSS, accessibility, component architecture
- **backend** — API design, SQL, auth, error handling
- **devops** — Docker, CI/CD, env config, monitoring
- **debugging** — root cause analysis, performance profiling
- **ai-safety** — prompt injection guards, bias detection
`;

  await writeFile(join(rulesDir, 'ast-skills.mdc'), metaRule);
}

// ─── Gemini Adapter ───────────────────────────────────────────────────────────

function formatForGemini(skill: Skill, input: Record<string, unknown>): string {
  const lines: string[] = [];

  lines.push(`SYSTEM INSTRUCTION — Skill: ${skill.name}`);
  lines.push(`Skill ID: ${skill.id} | Category: ${skill.category}`);
  lines.push(`Tags: ${skill.tags.join(', ')}`);
  lines.push('='.repeat(60));
  lines.push('');

  lines.push(`TASK DESCRIPTION`);
  lines.push(skill.description);
  lines.push('');

  lines.push('STEP-BY-STEP INSTRUCTIONS');
  skill.instructions.forEach((step, i) => {
    lines.push(`[${i + 1}] ${step}`);
  });
  lines.push('');

  lines.push('HARD CONSTRAINTS (must follow)');
  skill.constraints.forEach((c, i) => {
    lines.push(`  ${i + 1}. ${c}`);
  });
  lines.push('');

  if (Object.keys(input).length > 0) {
    lines.push('INPUT DATA');
    for (const [key, val] of Object.entries(input)) {
      const display = typeof val === 'string' ? val : JSON.stringify(val, null, 2);
      lines.push(`  ${key.toUpperCase()}: ${display}`);
    }
    lines.push('');
  }

  lines.push('REQUIRED OUTPUT FORMAT');
  lines.push(skill.output_format);
  lines.push('');

  lines.push('SELF-VERIFICATION (check each before responding)');
  skill.self_check.forEach((q, i) => {
    lines.push(`  [${i + 1}] ${q}`);
  });

  return lines.join('\n');
}

async function installGemini(projectDir: string): Promise<void> {
  const geminiDir = join(projectDir, '.gemini');
  if (!existsSync(geminiDir)) {
    await mkdir(geminiDir, { recursive: true });
  }

  const systemMd = `# Gemini System Instructions — AI Skills Toolbox

This project uses [AI Skills Toolbox](https://github.com/AClaww/ai-skills-toolbox).
Skills are in \`.ast/skills/\`. Run \`ast run <skill-id> --adapter gemini\` to get a formatted prompt.
`;
  await writeFile(join(geminiDir, 'system.md'), systemMd);
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Format a skill's prompt for a specific adapter.
 */
export function formatSkillForAdapter(
  adapterName: string,
  skill: Skill,
  input: Record<string, unknown> = {},
): string {
  switch (adapterName.toLowerCase()) {
    case 'claude':
      return formatForClaude(skill, input);
    case 'cursor':
      return formatForCursor(skill, input);
    case 'gemini':
      return formatForGemini(skill, input);
    default:
      // Generic markdown fallback
      return formatForCursor(skill, input);
  }
}

/**
 * Install an adapter into the project directory.
 */
export async function installAdapter(adapterName: string, projectDir: string): Promise<void> {
  switch (adapterName.toLowerCase()) {
    case 'claude':
      return installClaude(projectDir);
    case 'cursor':
      return installCursor(projectDir);
    case 'gemini':
      return installGemini(projectDir);
    case 'all':
      await installClaude(projectDir);
      await installCursor(projectDir);
      await installGemini(projectDir);
      return;
    default:
      throw new Error(`Unknown adapter: "${adapterName}". Valid: claude, cursor, gemini, all`);
  }
}

export const SUPPORTED_ADAPTERS = ['claude', 'cursor', 'gemini'] as const;
export type SupportedAdapter = (typeof SUPPORTED_ADAPTERS)[number];
