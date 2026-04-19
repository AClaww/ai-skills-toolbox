# Changelog

All notable changes to Ai-Astra will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed
- Renamed project from `ai-skills-toolbox` to `ai-astra`
- CLI binary renamed from `ast` to `astra`
- Install directory renamed from `.ast/` to `.astra/`

## [0.1.0] — 2026-04-19

### Added
- **20 high-quality skills** across 6 categories:
  - Core reliability: anti-hallucination, structured reasoning, verification loop, output formatting
  - Frontend: React infinite loop debugger, component refactor, CSS layout fix, accessibility audit
  - Backend: REST API design, SQL optimization, auth implementation, error handling
  - DevOps: Dockerfile optimizer, CI/CD setup, env config, monitoring/observability
  - Debugging: root cause analysis, performance profiling
  - AI Safety: prompt injection guard, bias detection
- **5 role-based bundles**: frontend-engineer, backend-engineer, devops-engineer, ai-agent-builder, full-stack
- **3 multi-step workflows**: ship-feature, fix-bug, security-review
- **3 tool adapters**: Claude (XML system prompts), Cursor (.mdc rules), Gemini (structured prompts)
- **Full CLI** (`astra`) with commands: `init`, `list`, `search`, `info`, `run`, `validate`, `workflow`
- **TypeScript SDK** with programmatic API for `runSkill()`, `searchSkills()`, `loadBundle()`, `runWorkflow()`
- **Skill execution engine** with input validation and self-check framework
- **GitHub Actions CI** pipeline with build, test, and lint stages
- **Vitest test suite** covering registry, bundles, workflows, adapters, and execution
- **MIT License** and contribution guidelines

[0.1.0]: https://github.com/AClaww/ai-astra/releases/tag/v0.1.0
