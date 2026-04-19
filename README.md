# AI Skills Toolbox (AST)

> **npm for AI behavior** — a universal, installable library of AI "skills" (prompt playbooks + guardrails) that dramatically improves the reliability of coding assistants like Claude, Cursor, and Gemini.

[![npm version](https://img.shields.io/npm/v/ai-skills-toolbox)](https://npmjs.com/package/ai-skills-toolbox)
[![CI](https://github.com/AClaww/ai-skills-toolbox/actions/workflows/ci.yml/badge.svg)](https://github.com/AClaww/ai-skills-toolbox/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## The Problem

AI coding assistants are powerful but unreliable. They:
- **Hallucinate** facts, APIs, and function signatures
- **Jump to conclusions** without showing their reasoning
- **Ignore edge cases** because no one told them to look
- **Drift** from your intent over long conversations

The root cause isn't the model — it's the lack of structure.

## The Solution

AST provides a **reliability layer** between you and your AI assistant. Each skill is a structured instruction bundle that forces the AI to:

- Think in explicit steps
- List and test assumptions
- Validate its own output
- Admit uncertainty rather than fabricate

Think of it as: **if ESLint caught AI behavior problems, it would run skills.**

---

## Quick Start

```bash
# Install in your project (Cursor by default)
npx ai-skills-toolbox init --cursor

# Or set up for Claude Code
npx ai-skills-toolbox init --claude

# Or all at once
npx ai-skills-toolbox init --all
```

This creates a `.ast/` directory with skills installed and configures your AI tool.

---

## CLI Commands

```bash
ast list                          # Browse all 20+ skills by category
ast list --bundles                # Show role-based skill bundles
ast list --workflows              # Show multi-step workflows
ast search "react debugging"      # Find relevant skills
ast info core.thinking.structured-reasoning   # Full skill details
ast run debugging.root-cause-analysis         # Generate a formatted prompt
ast run backend.api-design --adapter cursor   # For Cursor
ast validate ./my-skill.json      # Validate a custom skill
ast workflow fix-bug              # Run a multi-step workflow
```

---

## Skills (20 included)

### Core Reliability
| Skill | What it does |
|-------|-------------|
| `core.reliability.anti-hallucination` | Forces source citations, admits uncertainty, flags fabrications |
| `core.thinking.structured-reasoning` | Chain-of-thought with explicit assumptions and alternatives |
| `core.quality.verification-loop` | Generate → validate → fix → re-validate cycle |
| `core.output-formatting` | Strict output format enforcement (JSON, diff, etc.) |

### Frontend
| Skill | What it does |
|-------|-------------|
| `frontend.debug-react-infinite-loop` | Traces useEffect cycles and fixes render loops |
| `frontend.component-refactor` | Extracts and decomposes React components safely |
| `frontend.css-layout-fix` | Debugs flexbox/grid layout issues systematically |
| `frontend.accessibility-audit` | WCAG 2.1 AA compliance check |

### Backend
| Skill | What it does |
|-------|-------------|
| `backend.api-design` | RESTful API design with correct HTTP semantics |
| `backend.sql-optimization` | Identifies missing indexes, N+1 patterns, slow scans |
| `backend.auth-implementation` | JWT/OAuth2/session auth with OWASP controls |
| `backend.error-handling` | Typed error taxonomy with proper propagation |

### DevOps
| Skill | What it does |
|-------|-------------|
| `devops.dockerfile-optimization` | Reduces image size, fixes security, improves cache |
| `devops.ci-cd-setup` | CI/CD pipeline with caching, scanning, and staged deploys |
| `devops.env-config` | Typed env validation with secrets separation |
| `devops.monitoring-setup` | Structured logging, golden signals, SLO definitions |

### Debugging
| Skill | What it does |
|-------|-------------|
| `debugging.root-cause-analysis` | Reproduce → isolate → identify → fix methodology |
| `debugging.performance-profiling` | Measure-first profiling approach to find real bottlenecks |

### AI Safety
| Skill | What it does |
|-------|-------------|
| `ai-safety.prompt-injection-guard` | Detects direct and indirect injection vectors |
| `ai-safety.bias-detection` | Audits AI outputs for demographic bias and harm potential |

---

## Bundles (Role-Based Packs)

Install a pre-curated set of skills for your role:

```bash
ast list --bundles
```

| Bundle | Skills |
|--------|--------|
| `frontend-engineer` | React debugging, CSS, accessibility, component architecture |
| `backend-engineer` | API design, SQL, auth, error handling |
| `devops-engineer` | Docker, CI/CD, env config, monitoring |
| `ai-agent-builder` | Anti-hallucination, safety, structured reasoning |
| `full-stack` | All of the above, curated for full-stack work |

---

## Workflows (Multi-Step Pipelines)

Workflows chain multiple skills together:

```bash
ast workflow fix-bug
ast workflow ship-feature
ast workflow security-review
```

| Workflow | Steps |
|----------|-------|
| `fix-bug` | Root cause analysis → Fix planning → Verification |
| `ship-feature` | Requirements analysis → API design → Error handling → Verification |
| `security-review` | Auth review → Injection audit → Findings verification |

---

## Adapters

Skills are formatted differently for each tool:

### Claude
```bash
ast init --claude
ast run debugging.root-cause-analysis --adapter claude
```
Outputs an XML-structured system prompt optimized for Claude's long-context understanding.

### Cursor
```bash
ast init --cursor
ast run debugging.root-cause-analysis --adapter cursor
```
Outputs `.mdc` rule files for `.cursor/rules/` with frontmatter and markdown formatting.

### Gemini
```bash
ast init --gemini
ast run debugging.root-cause-analysis --adapter gemini
```
Outputs numbered structured prompts optimized for Gemini's instruction-following format.

---

## Skill Format

Every skill is a strict JSON schema:

```json
{
  "id": "debugging.root-cause-analysis",
  "name": "Root Cause Analysis",
  "category": "debugging",
  "tags": ["debugging", "bugs", "systematic"],
  "input_schema": {
    "bug_description": { "type": "string", "description": "...", "required": true }
  },
  "instructions": [
    "Step 1 — REPRODUCE: ...",
    "Step 2 — ISOLATE: ...",
    "Step 3 — HYPOTHESIZE: ..."
  ],
  "constraints": [
    "Never guess at a fix without confirming the root cause",
    "Never change more code than necessary"
  ],
  "output_format": "Investigation report: reproduction → isolation → root cause → fix → verification",
  "self_check": [
    "Can I state the root cause in one specific sentence?",
    "Does my fix address the root cause or the symptom?"
  ],
  "examples": [{ "input": {}, "expected_output": "...", "explanation": "..." }],
  "version": "1.0.0"
}
```

---

## Creating Custom Skills

```bash
# Copy an existing skill as a template
cp .ast/skills/core/anti-hallucination.json ./my-custom-skill.json

# Edit it, then validate
ast validate ./my-custom-skill.json

# Install it
cp ./my-custom-skill.json .ast/skills/core/
```

See [CONTRIBUTING.md](.github/CONTRIBUTING.md) for skill quality guidelines.

---

## Why This Works

| Problem | AST Solution |
|---------|-------------|
| Hallucinations | `constraints` + source citation requirements |
| Weak reasoning | Step-by-step `instructions` with explicit structure |
| Overconfidence | `self_check` questions before responding |
| Context drift | Structured workflows with input mapping |
| Inconsistency | Reusable, versioned skill definitions |

---

## Programmatic API

```typescript
import { runSkill, searchSkills, loadBundle } from 'ai-skills-toolbox';

// Generate a prompt for a skill
const result = await runSkill('debugging.root-cause-analysis', {
  bug_description: 'User login fails after 5 minutes',
  expected: 'User stays logged in for the session duration'
}, 'claude');

console.log(result.output);     // Formatted prompt
console.log(result.validation); // Self-check questions

// Search for relevant skills
const skills = await searchSkills('performance optimization');

// Load a bundle
const { bundle, skills: bundleSkills } = await loadBundle('backend-engineer');
```

---

## Roadmap

- [ ] 1000+ skills across all categories
- [ ] Skill marketplace (community contributions)
- [ ] VS Code extension
- [ ] Web catalog at ast.dev
- [ ] AI-powered skill recommendations
- [ ] Auto-learning skills from your codebase patterns

---

## Contributing

See [CONTRIBUTING.md](.github/CONTRIBUTING.md). PRs for new skills welcome — quality over quantity.

## License

MIT — see [LICENSE](LICENSE)
