# Ai-Astra

> **The reliability layer for AI coding.** A universal, installable library of AI "skills" (prompt playbooks + guardrails) that makes Claude, Cursor, and Gemini dramatically more predictable, honest, and useful. Think **npm for AI behavior**.

<p align="center">
  <img src="https://raw.githubusercontent.com/AClaww/ai-astra/main/docs/demo.svg" alt="Ai-Astra 60-second demo: npx init, astra list, astra run producing a structured XML prompt" width="820">
</p>

[![npm version](https://img.shields.io/npm/v/ai-astra)](https://npmjs.com/package/ai-astra)
[![CI](https://github.com/AClaww/ai-astra/actions/workflows/ci.yml/badge.svg)](https://github.com/AClaww/ai-astra/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## Why Ai-Astra exists (and why you should care)

AI coding assistants are powerful — and the single biggest reason teams don't trust them is **inconsistent behavior**. The same prompt gives a great answer today and a hallucinated one tomorrow. The model invents APIs. It jumps to a fix without a diagnosis. It claims "done" when the code doesn't compile. It forgets the edge cases because no one told it to check.

The problem isn't the model. The problem is that **every developer writes their own ad-hoc prompts from scratch, every time**. There is no shared, versioned, testable standard for how an AI should think about a React infinite loop, or a slow SQL query, or a JWT auth flow.

Ai-Astra fixes that. It's a library of **20+ battle-ready skills** — each one a structured instruction bundle with explicit steps, hard constraints, and self-check questions the AI must answer before responding. Install it in 10 seconds with `npx ai-astra init`, and your AI assistant starts acting like a disciplined senior engineer instead of an overconfident intern.

## How this makes the world of AI better

1. **It kills hallucinations at the source.** Every skill ships with `constraints` like *"Never invent an API — cite the file and line or say you don't know"* and `self_check` questions like *"Can I point to the exact source of this claim?"* Models don't drift because the guardrails are in the prompt, not a vibe.

2. **It turns prompt engineering into a shared, versioned asset.** Your best prompt for debugging React loops shouldn't live in one person's Notion. In Ai-Astra it's a JSON file with a version number, tests, and a PR history. The whole team — and the whole community — benefits from every improvement.

3. **It works across every major AI tool.** One skill definition → three optimized outputs: XML-tagged system prompts for Claude, `.mdc` rules for Cursor, numbered instruction blocks for Gemini. Switch tools without rewriting your prompt library.

4. **It composes.** Individual skills handle one task well. **Bundles** give you a curated set for your role (frontend, backend, DevOps, AI-agent-builder). **Workflows** chain skills into multi-step pipelines (`ship-feature`, `fix-bug`, `security-review`) where each step's output feeds the next — giving you deterministic, end-to-end AI playbooks instead of one-shot prompts.

5. **It's honest about uncertainty.** Every skill forces the model to flag assumptions, admit when it doesn't have enough context, and ask for clarification rather than fabricate. That single discipline shift is what separates AI tools that ship production code from ones that create bugs.

6. **It's open, extensible, and owns no lock-in.** MIT licensed. Skills are plain JSON. Write your own in 5 minutes, validate with `astra validate`, and contribute back. No SaaS, no account, no telemetry.

## Key features at a glance

| Feature | What it does for you |
|---|---|
| **20 curated skills** across 6 categories | Anti-hallucination, structured reasoning, verification loops, React/CSS/a11y debugging, API/SQL/auth design, Docker/CI-CD/monitoring, root-cause analysis, prompt-injection defense, bias detection |
| **5 role-based bundles** | One command installs a complete, coherent toolkit for frontend, backend, DevOps, AI-agent builders, or full-stack work |
| **3 multi-step workflows** | `ship-feature`, `fix-bug`, `security-review` — chained skill pipelines with automatic output piping between steps |
| **3 tool adapters** | Same skill, three tool-native formats: Claude (XML), Cursor (MDC), Gemini (structured prompts) |
| **Full CLI** (`astra`) | `init`, `list`, `search`, `info`, `run`, `validate`, `workflow` — everything is one command |
| **TypeScript SDK** | `runSkill()`, `searchSkills()`, `loadBundle()`, `runWorkflow()` for programmatic use inside your own agents |
| **Self-check enforcement** | Every skill forces the model to answer 2–4 verification questions before finalizing output |
| **Input schema validation** | Skills declare required inputs; the engine rejects malformed calls at the boundary instead of letting the model hallucinate |
| **Version-pinned & testable** | Semver on every skill, CI-gated schema validation on every PR, Vitest coverage of the full registry/bundle/workflow/adapter surface |
| **Zero lock-in** | Pure JSON + TypeScript, MIT license, no SaaS backend, no account, no telemetry |

## Quick start

```bash
# Install for Cursor (default)
npx ai-astra init --cursor

# Or Claude Code
npx ai-astra init --claude

# Or all three at once
npx ai-astra init --all
```

This creates a `.astra/` directory with skills installed and wires your AI tool to use them.

## CLI

```bash
astra list                                          # Browse all 20+ skills
astra list --bundles                                # Show role-based bundles
astra list --workflows                              # Show multi-step workflows
astra search "react debugging"                      # Find relevant skills
astra info core.thinking.structured-reasoning       # Full skill details
astra run debugging.root-cause-analysis             # Generate a prompt
astra run backend.api-design --adapter cursor       # Target a specific tool
astra validate ./my-skill.json                      # Validate a custom skill
astra workflow fix-bug                              # Run a multi-step workflow
```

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
| `debugging.performance-profiling` | Measure-first profiling to find real bottlenecks |

### AI Safety
| Skill | What it does |
|-------|-------------|
| `ai-safety.prompt-injection-guard` | Detects direct and indirect injection vectors |
| `ai-safety.bias-detection` | Audits AI outputs for demographic bias and harm potential |

## Bundles

```bash
astra list --bundles
```

| Bundle | Scope |
|--------|--------|
| `frontend-engineer` | React debugging, CSS, accessibility, component architecture |
| `backend-engineer` | API design, SQL, auth, error handling |
| `devops-engineer` | Docker, CI/CD, env config, monitoring |
| `ai-agent-builder` | Anti-hallucination, safety, structured reasoning |
| `full-stack` | Curated cross-section for full-stack work |

## Workflows

```bash
astra workflow fix-bug
astra workflow ship-feature
astra workflow security-review
```

| Workflow | Steps |
|----------|-------|
| `fix-bug` | Root cause analysis → Fix planning → Verification |
| `ship-feature` | Requirements → API design → Error handling → Verification |
| `security-review` | Auth review → Injection audit → Findings verification |

## Adapters

Same skill, three tool-native outputs:

- **Claude** — XML-structured system prompts for long-context understanding
- **Cursor** — `.mdc` rule files with frontmatter for `.cursor/rules/`
- **Gemini** — Numbered structured prompts optimized for instruction-following

```bash
astra run debugging.root-cause-analysis --adapter claude
astra run debugging.root-cause-analysis --adapter cursor
astra run debugging.root-cause-analysis --adapter gemini
```

## Skill format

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

## Creating custom skills

```bash
cp .astra/skills/core/anti-hallucination.json ./my-custom-skill.json
# edit it, then:
astra validate ./my-custom-skill.json
cp ./my-custom-skill.json .astra/skills/core/
```

See [CONTRIBUTING.md](.github/CONTRIBUTING.md) for skill quality guidelines.

## Why this actually works

| Problem with raw AI assistants | Ai-Astra solution |
|---------|-------------|
| Hallucinations | `constraints` + source-citation requirements |
| Weak reasoning | Step-by-step `instructions` with explicit structure |
| Overconfidence | `self_check` questions before responding |
| Context drift | Structured workflows with input mapping between steps |
| Inconsistency across team / tool | Reusable, versioned, tool-adapter-aware definitions |

## Programmatic API

```typescript
import { runSkill, searchSkills, loadBundle } from 'ai-astra';

const result = await runSkill('debugging.root-cause-analysis', {
  bug_description: 'User login fails after 5 minutes',
  expected: 'User stays logged in for the session duration'
}, 'claude');

console.log(result.output);     // Formatted prompt
console.log(result.validation); // Self-check questions

const skills = await searchSkills('performance optimization');
const { bundle, skills: bundleSkills } = await loadBundle('backend-engineer');
```

## Honest disclosure (what this is NOT, yet)

So the repo can sell itself without overselling:

- **v0.1 — ships 20 high-quality skills, not 1000.** Depth over breadth on launch. The roadmap is community-driven from here.
- **No independent benchmarks yet.** The reliability claims are based on the structural discipline skills enforce (explicit steps, constraints, self-checks). Formal A/B evaluation vs. raw prompts is planned but not yet published.
- **Brand new project.** No Fortune-500 logos on the README. What it does have: a clean schema, passing CI, full test coverage on the core registry/engine/adapter surface, and an MIT license.

If any of those matter to you, the code is auditable in an afternoon.

## Roadmap

- [ ] Community skill marketplace
- [ ] VS Code extension
- [ ] Web catalog
- [ ] Published A/B eval (skill vs. raw prompt)
- [ ] Auto-learning skills from your codebase patterns
- [ ] 100+ skills via community contribution

## Contributing

See [CONTRIBUTING.md](.github/CONTRIBUTING.md). PRs for new skills welcome — quality over quantity.

## License

MIT — see [LICENSE](LICENSE)
