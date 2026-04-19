# Contributing to AI Skills Toolbox

Thanks for your interest in contributing! Here's how to get started.

## Adding a New Skill

1. Create a JSON file in the appropriate `skills/<category>/` directory
2. Follow the skill schema (see `src/core/types.ts` for the `Skill` interface)
3. Every skill must have:
   - Unique `id` in format `category.name` (lowercase, dots and hyphens only)
   - At least 4 actionable instructions
   - At least 3 constraints
   - At least 2 self-check questions
   - At least 1 example with realistic input/output
4. Run `npm test` to validate your skill
5. Submit a PR

## Skill Quality Guidelines

- **Be specific**: "Check if useEffect dependencies include all referenced state variables" is better than "Check dependencies"
- **Be actionable**: Each instruction should tell the AI exactly what to do
- **Be honest**: Constraints should include "admit when unsure" and "ask for clarification"
- **Be testable**: Self-checks should be verifiable, not vague

## Adding a Bundle

1. Create a JSON file in `bundles/`
2. Reference existing skill IDs
3. Include 5-10 skills that form a coherent role

## Adding a Workflow

1. Create a JSON file in `workflows/`
2. Each step must reference an existing skill ID
3. Use `input_map` to chain step outputs

## Development

```bash
npm install
npm run dev    # Watch mode
npm test       # Run tests
npm run build  # Production build
```

## Code Style

- TypeScript strict mode
- Prettier for formatting
- No `any` types
- Meaningful variable names
