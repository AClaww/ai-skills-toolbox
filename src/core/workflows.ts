import { readFile, readdir } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';
import { executeSkill } from './engine.js';
import { loadSkill } from './registry.js';
import type { Workflow, WorkflowStep, SkillResult } from './types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

export function getWorkflowsDir(): string {
  return join(__dirname, '..', '..', 'workflows');
}

/**
 * Load a workflow definition by ID.
 */
export async function loadWorkflow(workflowId: string): Promise<Workflow> {
  const workflowsDir = getWorkflowsDir();
  const filePath = join(workflowsDir, `${workflowId}.json`);

  if (!existsSync(filePath)) {
    throw new Error(
      `Workflow not found: "${workflowId}". Run "astra list --workflows" to see available workflows.`,
    );
  }

  const raw = await readFile(filePath, 'utf-8');
  return JSON.parse(raw) as Workflow;
}

/**
 * Execute a multi-step workflow, piping outputs between steps.
 *
 * Each step receives its own input, optionally mapped from previous step outputs
 * via the step's input_map field: { "key": "step_1" } means set key = result of step 1.
 */
export async function runWorkflow(
  workflow: Workflow,
  initialInput: Record<string, unknown> = {},
  adapterName = 'claude',
): Promise<{ results: SkillResult[]; success: boolean; summary: string }> {
  const results: SkillResult[] = [];

  for (let i = 0; i < workflow.steps.length; i++) {
    const step: WorkflowStep = workflow.steps[i];

    // Build step input: start from initialInput, then apply input_map
    const stepInput: Record<string, unknown> = { ...initialInput };

    if (step.input_map) {
      for (const [inputKey, source] of Object.entries(step.input_map)) {
        // source format: "step_N" where N is 1-indexed
        const match = source.match(/^step_(\d+)$/);
        if (match) {
          const stepIndex = parseInt(match[1], 10) - 1;
          if (stepIndex >= 0 && stepIndex < results.length) {
            stepInput[inputKey] = results[stepIndex].output;
          }
        } else if (source in initialInput) {
          stepInput[inputKey] = initialInput[source];
        }
      }
    }

    // Load skill and execute
    let result: SkillResult;
    try {
      const skill = await loadSkill(step.skill_id);
      result = executeSkill(skill, stepInput, adapterName);
    } catch (err) {
      result = {
        success: false,
        output: `Step "${step.name}" failed: ${String(err)}`,
        validation: {
          passed: false,
          checks: [{ check: 'Skill loaded successfully', passed: false, note: String(err) }],
        },
        metadata: {
          skill_id: step.skill_id,
          duration_ms: 0,
          adapter: adapterName,
        },
      };
    }

    results.push(result);

    if (!result.success) {
      return {
        results,
        success: false,
        summary: `Workflow "${workflow.name}" failed at step ${i + 1}: "${step.name}"`,
      };
    }
  }

  return {
    results,
    success: true,
    summary: `Workflow "${workflow.name}" completed ${results.length} steps successfully.`,
  };
}

/**
 * Load all available workflow definitions.
 */
export async function loadAllWorkflows(): Promise<Workflow[]> {
  const workflowsDir = getWorkflowsDir();
  if (!existsSync(workflowsDir)) return [];

  const entries = await readdir(workflowsDir);
  const workflows: Workflow[] = [];

  for (const file of entries) {
    if (!file.endsWith('.json')) continue;
    try {
      const raw = await readFile(join(workflowsDir, file), 'utf-8');
      const workflow = JSON.parse(raw) as Workflow;
      if (workflow.id && workflow.name) workflows.push(workflow);
    } catch {
      // skip malformed
    }
  }

  return workflows;
}
