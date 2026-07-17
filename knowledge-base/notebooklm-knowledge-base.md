# Knowledge Base: Claude Code — Полное руководство и лучшие практики

> Source: Google NotebookLM · Updated: 2026-03-07

---

## 1. Claude Code CLI & Agentic Workflows

Claude Code is an agentic coding assistant that lives in your terminal — capable of understanding your entire codebase, editing files, running shell commands, and managing Git workflows through natural language.

**Operating Modes:**
- **Plan Mode** (`Shift+Tab+Tab`) — forces analysis + implementation plan before writing code; prevents architectural mistakes
- **Auto-accept (YOLO) Mode** (`Shift+Tab`) — Claude works autonomously without permission prompts

**Course Correction:**
- `Esc` — interrupt Claude mid-task
- Double-tap `Esc` — rewind the conversation
- Ask Claude explicitly to undo changes

---

## 2. Context Management & CLAUDE.md

Context management is the primary failure mode and most critical skill for success with LLMs.

**The `CLAUDE.md` File:**
- Project's persistent memory, loaded at the start of every session
- Must contain: hard rules, architecture pointers, specific commands
- Must NOT be used as a linter (too slow and expensive)
- Keep under 100–200 lines / 2000 tokens — bloated config degrades AI performance
- Use progressive disclosure: "For database guidelines, see `docs/DB.md`"

**Context Clearing:**
- Clear context (`/clear`) when it reaches 30% capacity or ~60k tokens
- Noisy command outputs and old histories degrade output quality

---

## 3. Extending Claude: Skills, Subagents & MCP

**Agent Skills:**
- Self-contained procedural workflows stored in `SKILL.md`
- Quality over quantity: 20–30 well-defined skills >> massive generic library
- Auto-discovered via metadata, loaded only when needed

**Model Context Protocol (MCP):**
- Connects Claude to external data: Figma, Sentry, Notion, databases
- Anti-pattern: using more than 20k tokens for MCPs cripples the context window
- MCPs should act as secure data gateways, not massive abstractions

**Subagents:**
- Isolated Claude clones for specialized tasks (research, accessibility audits, code review)
- Run in their own context windows, report back summaries
- Keeps the main conversation clean for implementation

**Hooks:**
- Automated scripts triggered by events (`PreToolUse`, `UserPromptSubmit`)
- Example: auto-run TypeScript build checker or test runner before committing

---

## 4. Autonomous Orchestration & The Ralph Wiggum Loop

For massive tasks (e.g. refactoring 50k+ lines), a single Claude session will fail due to context exhaustion.

**The Ralph Wiggum Loop:**
- Autonomous bash script that repeatedly spawns fresh Claude instances
- Reads tasks from structured `prd.json`
- Tracks learnings in `progress.txt` or `AGENTS.md`
- Works one small task at a time → marks "passed" → commits → exits

**Guardrails required:**
- Git history, typecheckers, automated tests, CI/CD pipelines

**Git Worktrees:**
- Run multiple Claude Code sessions in isolated environments simultaneously
- Prevents branch conflicts during parallel development

---

## 5. Integration: Google NotebookLM & Artifacts

**Why NotebookLM over local RAG:**
- Standard RAG is token-heavy and prone to hallucinations
- NotebookLM (powered by Gemini 2.5) uses only uploaded documents → grounded, citation-backed answers

**notebooklm-py CLI:**
- Browser automation (Playwright) connecting Claude to NotebookLM
- Enables autonomous artifact generation: Audio Overviews, Video Overviews, Quizzes, Flashcards, Slide Decks

---

## 6. Software Architecture: 12-Factor App

| Factor | Rule |
|--------|------|
| 1. Codebase | One codebase in version control, many deploys |
| 2. Dependencies | Explicitly declare and isolate all dependencies |
| 3. Config | Store config in environment variables, not code |
| 4. Backing Services | Databases/caches/queues as swappable attached resources |
| 5. Build/Release/Run | Strictly separate build from execution |
| 6. Processes | Stateless processes only |
| 7. Port Binding | Export services via port binding |
| 8. Concurrency | Scale by adding processes |
| 9. Disposability | Fast startup, graceful shutdown |
| 10. Dev/Prod Parity | Keep environments identical |
| 11. Logs | Treat logs as event streams, not static files |
| 12. Admin Processes | Run migrations as one-off processes |

---

## 7. UI/UX Design & Documentation Automation

**Combating "AI Slop":**
- Avoid: purple gradients, centered layouts, repetitive rounded corners, Inter font defaults
- Require: specific design tokens, mathematically precise values, bold design decisions

**GSD (Get Shit Done) Framework:**
- Connects Figma → Claude Code via MCP
- Claude reads exact Figma design tokens
- Auto-updates `.mdx` files, exports screenshots, pushes to GitHub
- Triggers instant rebuild on Mintlify

---

## 8. Prompt Engineering & Model Selection

**Model Routing:**
| Model | Best For |
|-------|----------|
| Opus 4.6 | Deep reasoning, architectural reviews, high-stakes coding |
| Sonnet 4.6 | Everyday coding, agentic loops (workhorse) |
| Haiku 4.5 | Fast subagent tasks, information retrieval |

**Prompt Structure Best Practices:**
- Use XML tags for structure
- Provide few-shot examples
- Separate instructions from data
- Require "think step-by-step" before final answer

**Constitutional AI:**
- Models critique their own responses against ethical rules during training
- Outputs revised, harmless versions — minimizes manual human labeling
