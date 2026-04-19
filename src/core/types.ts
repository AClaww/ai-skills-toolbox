export interface Skill {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  input_schema: Record<string, InputField>;
  instructions: string[];
  constraints: string[];
  output_format: string;
  self_check: string[];
  examples: SkillExample[];
  version: string;
  author?: string;
}

export interface InputField {
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  description: string;
  required?: boolean;
}

export interface SkillExample {
  input: Record<string, unknown>;
  expected_output: string;
  explanation?: string;
}

export interface Bundle {
  id: string;
  name: string;
  description: string;
  skills: string[]; // skill IDs
  tags: string[];
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
  tags: string[];
}

export interface WorkflowStep {
  skill_id: string;
  name: string;
  description: string;
  input_map?: Record<string, string>; // maps previous step outputs
  condition?: string;
}

export interface SkillResult {
  success: boolean;
  output: string;
  validation: ValidationResult;
  metadata: {
    skill_id: string;
    duration_ms: number;
    adapter: string;
  };
}

export interface ValidationResult {
  passed: boolean;
  checks: { check: string; passed: boolean; note?: string }[];
}

export interface AdapterConfig {
  name: string;
  format: (skill: Skill, input: Record<string, unknown>) => string;
  install: (skillsDir: string) => Promise<void>;
}

export interface AstraConfig {
  adapter: 'claude' | 'cursor' | 'gemini' | 'all';
  skillsDir: string;
  registryUrl?: string;
}
