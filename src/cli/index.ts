#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { writeFile, mkdir, readFile, cp } from 'fs/promises';
import { existsSync, readFileSync } from 'fs';
import { join, resolve } from 'path';
import { loadAllSkills, loadSkill, searchSkills, validateSkill, getSkillsDir } from '../core/registry.js';
import { loadAllBundles } from '../core/bundles.js';
import { loadAllWorkflows, loadWorkflow, runWorkflow } from '../core/workflows.js';
import { runSkill } from '../core/engine.js';
import { installAdapter, formatSkillForAdapter, SUPPORTED_ADAPTERS } from '../adapters/index.js';

// Read version from package.json at runtime
function getVersion(): string {
  try {
    const pkgPath = new URL('../../package.json', import.meta.url);
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8')) as { version: string };
    return pkg.version;
  } catch {
    return '0.1.0';
  }
}

const program = new Command();

program
  .name('ast')
  .description(chalk.bold('AI Skills Toolbox') + ' — npm for AI behavior')
  .version(getVersion());

// ─── init ─────────────────────────────────────────────────────────────────────

program
  .command('init')
  .description('Initialize AI Skills Toolbox in the current project')
  .option('--claude', 'Set up Claude (CLAUDE.md) adapter')
  .option('--cursor', 'Set up Cursor (.cursor/rules/) adapter')
  .option('--gemini', 'Set up Gemini (.gemini/) adapter')
  .option('--all', 'Set up all adapters')
  .action(async (options: { claude?: boolean; cursor?: boolean; gemini?: boolean; all?: boolean }) => {
    const spinner = ora('Initializing AI Skills Toolbox...').start();

    try {
      const projectDir = process.cwd();
      const astDir = join(projectDir, '.ast');

      // Create directory structure
      for (const sub of ['', 'skills', 'bundles', 'workflows']) {
        const dir = join(astDir, sub);
        if (!existsSync(dir)) await mkdir(dir, { recursive: true });
      }

      // Copy bundled skills into project
      const sourceSkills = getSkillsDir();
      if (existsSync(sourceSkills)) {
        await cp(sourceSkills, join(astDir, 'skills'), { recursive: true });
      }

      // Write config
      const adaptersToUse: string[] = [];
      if (options.all) adaptersToUse.push('claude', 'cursor', 'gemini');
      else {
        if (options.claude) adaptersToUse.push('claude');
        if (options.cursor) adaptersToUse.push('cursor');
        if (options.gemini) adaptersToUse.push('gemini');
        if (adaptersToUse.length === 0) adaptersToUse.push('cursor'); // smart default
      }

      await writeFile(
        join(astDir, 'config.json'),
        JSON.stringify({ adapter: adaptersToUse.join(','), skillsDir: '.ast/skills', version: getVersion() }, null, 2),
      );

      spinner.succeed('Project structure created');

      // Install each adapter
      for (const adapter of adaptersToUse) {
        const adapterSpinner = ora(`Setting up ${adapter} adapter...`).start();
        await installAdapter(adapter, projectDir);
        adapterSpinner.succeed(`${chalk.cyan(adapter)} adapter configured`);
      }

      console.log('');
      console.log(chalk.bold.green('✓ AI Skills Toolbox initialized!'));
      console.log('');
      console.log(`  ${chalk.dim('Skills:')}    ${chalk.yellow('.ast/skills/')}`);
      console.log(`  ${chalk.dim('Adapters:')}  ${chalk.yellow(adaptersToUse.join(', '))}`);
      console.log('');
      console.log(`  ${chalk.dim('Next steps:')}`);
      console.log(`    ${chalk.cyan('ast list')}              — see all skills`);
      console.log(`    ${chalk.cyan('ast search <query>')}    — find a skill`);
      console.log(`    ${chalk.cyan('ast info <skill-id>')}   — view skill details`);
      console.log(`    ${chalk.cyan('ast run <skill-id>')}    — generate a prompt`);
    } catch (err) {
      spinner.fail('Initialization failed');
      console.error(chalk.red(String(err)));
      process.exit(1);
    }
  });

// ─── list ─────────────────────────────────────────────────────────────────────

program
  .command('list')
  .description('List all available skills, bundles, and workflows')
  .option('--bundles', 'Show bundles only')
  .option('--workflows', 'Show workflows only')
  .option('--category <cat>', 'Filter by category')
  .option('--json', 'Output as JSON')
  .action(async (options: { bundles?: boolean; workflows?: boolean; category?: string; json?: boolean }) => {
    try {
      if (options.bundles) {
        const bundles = await loadAllBundles();
        if (options.json) { console.log(JSON.stringify(bundles, null, 2)); return; }
        console.log(chalk.bold('\n  Bundles\n'));
        for (const b of bundles) {
          console.log(`  ${chalk.cyan(b.id.padEnd(28))} ${b.name}`);
          console.log(`  ${' '.repeat(28)} ${chalk.dim(b.description)}`);
          console.log(`  ${' '.repeat(28)} ${chalk.dim(`${b.skills.length} skills`)}`);
          console.log('');
        }
        return;
      }

      if (options.workflows) {
        const workflows = await loadAllWorkflows();
        if (options.json) { console.log(JSON.stringify(workflows, null, 2)); return; }
        console.log(chalk.bold('\n  Workflows\n'));
        for (const w of workflows) {
          console.log(`  ${chalk.cyan(w.id.padEnd(28))} ${w.name}`);
          console.log(`  ${' '.repeat(28)} ${chalk.dim(w.description)}`);
          console.log(`  ${' '.repeat(28)} ${chalk.dim(`${w.steps.length} steps`)}`);
          console.log('');
        }
        return;
      }

      let skills = await loadAllSkills();
      if (options.category) {
        skills = skills.filter((s) => s.category === options.category);
      }

      if (options.json) { console.log(JSON.stringify(skills, null, 2)); return; }

      // Group by category
      const byCategory = new Map<string, typeof skills>();
      for (const skill of skills) {
        const cat = skill.category;
        if (!byCategory.has(cat)) byCategory.set(cat, []);
        byCategory.get(cat)!.push(skill);
      }

      console.log(chalk.bold(`\n  AI Skills Toolbox — ${skills.length} skills\n`));
      for (const [cat, catSkills] of byCategory) {
        console.log(chalk.bold.yellow(`  ${cat.toUpperCase()}`));
        for (const skill of catSkills) {
          const tags = skill.tags.slice(0, 3).map((t) => chalk.dim(`#${t}`)).join(' ');
          console.log(`    ${chalk.cyan(skill.id.padEnd(42))} ${skill.name}`);
          console.log(`    ${' '.repeat(42)} ${chalk.dim(skill.description.slice(0, 70))}…`);
          if (skill.tags.length) console.log(`    ${' '.repeat(42)} ${tags}`);
          console.log('');
        }
      }

      console.log(`  ${chalk.dim('Run')} ${chalk.cyan('ast info <skill-id>')} ${chalk.dim('for full details.')}`);
      console.log(`  ${chalk.dim('Run')} ${chalk.cyan('ast list --bundles')} ${chalk.dim('to see role bundles.')}`);
      console.log('');
    } catch (err) {
      console.error(chalk.red(String(err)));
      process.exit(1);
    }
  });

// ─── search ───────────────────────────────────────────────────────────────────

program
  .command('search <query>')
  .description('Search skills by keyword')
  .option('--limit <n>', 'Max results', '10')
  .option('--json', 'Output as JSON')
  .action(async (query: string, options: { limit: string; json?: boolean }) => {
    try {
      const limit = parseInt(options.limit, 10);
      const spinner = ora(`Searching for "${query}"...`).start();
      const results = await searchSkills(query, limit);
      spinner.stop();

      if (results.length === 0) {
        console.log(chalk.yellow(`\n  No skills found for "${query}"\n`));
        console.log(`  Try: ${chalk.cyan('ast list')} to browse all skills`);
        return;
      }

      if (options.json) { console.log(JSON.stringify(results, null, 2)); return; }

      console.log(chalk.bold(`\n  Found ${results.length} skill(s) for "${query}"\n`));
      for (const skill of results) {
        console.log(`  ${chalk.cyan(skill.id)}`);
        console.log(`  ${chalk.bold(skill.name)} ${chalk.dim(`[${skill.category}]`)}`);
        console.log(`  ${skill.description}`);
        console.log(`  ${skill.tags.map((t) => chalk.dim(`#${t}`)).join(' ')}`);
        console.log('');
      }
      console.log(`  ${chalk.dim('Run')} ${chalk.cyan('ast info <skill-id>')} ${chalk.dim('for full details')}`);
      console.log('');
    } catch (err) {
      console.error(chalk.red(String(err)));
      process.exit(1);
    }
  });

// ─── info ─────────────────────────────────────────────────────────────────────

program
  .command('info <skillId>')
  .description('Show full details for a skill')
  .option('--json', 'Output as JSON')
  .action(async (skillId: string, options: { json?: boolean }) => {
    try {
      const skill = await loadSkill(skillId);

      if (options.json) { console.log(JSON.stringify(skill, null, 2)); return; }

      console.log('');
      console.log(chalk.bold.cyan(`  ${skill.name}`));
      console.log(`  ${chalk.dim(`ID: ${skill.id} | Category: ${skill.category} | v${skill.version}`)}`);
      console.log(`  Tags: ${skill.tags.map((t) => chalk.yellow(`#${t}`)).join(' ')}`);
      console.log('');
      console.log(`  ${skill.description}`);
      console.log('');

      console.log(chalk.bold('  Instructions'));
      skill.instructions.forEach((step, i) => {
        console.log(`  ${chalk.dim(`${i + 1}.`)} ${step}`);
      });
      console.log('');

      console.log(chalk.bold('  Constraints'));
      skill.constraints.forEach((c) => console.log(`  ${chalk.red('✗')} ${c}`));
      console.log('');

      console.log(chalk.bold('  Output Format'));
      console.log(`  ${skill.output_format}`);
      console.log('');

      console.log(chalk.bold('  Self-Check Questions'));
      skill.self_check.forEach((q) => console.log(`  ${chalk.green('?')} ${q}`));
      console.log('');

      if (skill.examples?.length) {
        console.log(chalk.bold('  Example'));
        const ex = skill.examples[0];
        console.log(`  Input:  ${JSON.stringify(ex.input)}`);
        console.log(`  Output: ${ex.expected_output.slice(0, 120)}…`);
        if (ex.explanation) console.log(`  Why:    ${ex.explanation}`);
        console.log('');
      }

      console.log(
        `  ${chalk.dim('Run')} ${chalk.cyan(`ast run ${skillId}`)} ${chalk.dim('to generate a prompt for this skill')}`,
      );
      console.log('');
    } catch (err) {
      console.error(chalk.red(String(err)));
      process.exit(1);
    }
  });

// ─── run ──────────────────────────────────────────────────────────────────────

program
  .command('run <skillId>')
  .description('Generate a formatted prompt for a skill')
  .option('--adapter <name>', `Adapter to use: ${SUPPORTED_ADAPTERS.join(', ')}`, 'claude')
  .option('--output <file>', 'Write output to file instead of stdout')
  .option('--input <json>', 'Input as JSON string, e.g. \'{"code":"..."}\'')
  .action(async (skillId: string, options: { adapter: string; output?: string; input?: string }) => {
    try {
      let input: Record<string, unknown> = {};
      if (options.input) {
        try {
          input = JSON.parse(options.input) as Record<string, unknown>;
        } catch {
          console.error(chalk.red('Invalid JSON for --input flag'));
          process.exit(1);
        }
      }

      const spinner = ora(`Generating prompt for ${skillId}...`).start();
      const result = await runSkill(skillId, input, options.adapter);
      spinner.stop();

      if (!result.success) {
        console.error(chalk.red('\n  Failed:\n'));
        console.error(result.output);
        process.exit(1);
      }

      if (options.output) {
        await writeFile(resolve(options.output), result.output, 'utf-8');
        console.log(chalk.green(`\n  ✓ Written to ${options.output}`));
      } else {
        console.log('');
        console.log(chalk.dim('─'.repeat(60)));
        console.log(result.output);
        console.log(chalk.dim('─'.repeat(60)));
      }

      // Show self-check summary
      console.log('');
      console.log(chalk.bold(`  Self-Check (${result.validation.checks.length} questions)`));
      result.validation.checks.forEach((c) => {
        console.log(`  ${chalk.yellow('→')} ${c.check}`);
      });
      console.log('');
      console.log(chalk.dim(`  Generated in ${result.metadata.duration_ms}ms · adapter: ${result.metadata.adapter}`));
      console.log('');
    } catch (err) {
      console.error(chalk.red(String(err)));
      process.exit(1);
    }
  });

// ─── validate ─────────────────────────────────────────────────────────────────

program
  .command('validate <path>')
  .description('Validate a skill JSON file against the AST schema')
  .action(async (filePath: string) => {
    try {
      const absPath = resolve(filePath);
      if (!existsSync(absPath)) {
        console.error(chalk.red(`File not found: ${absPath}`));
        process.exit(1);
      }

      const raw = await readFile(absPath, 'utf-8');
      let data: unknown;
      try {
        data = JSON.parse(raw);
      } catch {
        console.error(chalk.red('Invalid JSON file'));
        process.exit(1);
      }

      const { valid, errors } = validateSkill(data);

      if (valid) {
        console.log(chalk.green(`\n  ✓ Valid skill: ${(data as { name: string }).name}\n`));
      } else {
        console.log(chalk.red(`\n  ✗ Invalid skill — ${errors.length} error(s):\n`));
        errors.forEach((e) => console.log(`    ${chalk.red('•')} ${e}`));
        console.log('');
        process.exit(1);
      }
    } catch (err) {
      console.error(chalk.red(String(err)));
      process.exit(1);
    }
  });

// ─── workflow ─────────────────────────────────────────────────────────────────

program
  .command('workflow <workflowId>')
  .description('Run a multi-step workflow')
  .option('--adapter <name>', 'Adapter to use', 'claude')
  .option('--input <json>', 'Initial input as JSON string')
  .option('--list', 'List all available workflows')
  .action(async (workflowId: string, options: { adapter: string; input?: string; list?: boolean }) => {
    try {
      if (options.list || workflowId === 'list') {
        const workflows = await loadAllWorkflows();
        console.log(chalk.bold('\n  Workflows\n'));
        for (const w of workflows) {
          console.log(`  ${chalk.cyan(w.id.padEnd(28))} ${w.name}`);
          console.log(`  ${' '.repeat(28)} ${chalk.dim(w.description)}`);
        }
        console.log('');
        return;
      }

      let input: Record<string, unknown> = {};
      if (options.input) {
        try {
          input = JSON.parse(options.input) as Record<string, unknown>;
        } catch {
          console.error(chalk.red('Invalid JSON for --input'));
          process.exit(1);
        }
      }

      const workflow = await loadWorkflow(workflowId);
      console.log(chalk.bold(`\n  Running workflow: ${workflow.name}`));
      console.log(`  ${chalk.dim(workflow.description)}`);
      console.log(`  ${chalk.dim(`${workflow.steps.length} steps`)}\n`);

      const { results, success, summary } = await runWorkflow(workflow, input, options.adapter);

      for (let i = 0; i < results.length; i++) {
        const step = workflow.steps[i];
        const result = results[i];
        const icon = result.success ? chalk.green('✓') : chalk.red('✗');
        console.log(`  ${icon} Step ${i + 1}: ${step.name}`);
        if (result.success) {
          console.log(chalk.dim('  ' + '─'.repeat(56)));
          console.log(result.output.split('\n').map((l) => `  ${l}`).join('\n'));
          console.log(chalk.dim('  ' + '─'.repeat(56)));
        } else {
          console.log(chalk.red(`     ${result.output}`));
        }
        console.log('');
      }

      if (success) {
        console.log(chalk.green(`  ✓ ${summary}\n`));
      } else {
        console.log(chalk.red(`  ✗ ${summary}\n`));
        process.exit(1);
      }
    } catch (err) {
      console.error(chalk.red(String(err)));
      process.exit(1);
    }
  });

program.parse();
