# PR Review Agent

An autonomous AI agent that reviews real GitHub pull requests end-to-end: it
plans its own investigation, calls tools to fetch live PR data, reasons over
diffs and full file content, and produces a structured code review — with a
measured evaluation harness to back up its accuracy, not just a demo.

## Results

**6/6 (100%) on the [agent-eval-fixtures](https://github.com/Acekingcoder/agent-eval-fixtures) benchmark** — 6 real GitHub PRs, each with one known bug across a different category (missing await, no error handling, race condition, N+1 query, missing validation, listener leak). See [`examples/eval-run-1.md`](examples/eval-run-1.md) for the full run.

This is a small, first-pass benchmark. A natural next step would be a larger,
more adversarial test suite to find where the agent actually breaks.

## How it works

The agent runs a genuine **plan → act → observe → terminate** loop (see [`examples/demo-run-1.md`](examples/demo-run-1.md) for a full real trace):

1. **Plan** — Claude decides what to investigate next based on everything it's learned so far.
2. **Act** — if it needs information, it calls a real tool (`list_changed_files`, `get_diff`, `get_file_content`) against the live GitHub API.
3. **Observe** — the real tool result is fed back in as new context.
4. **Repeat**, or **terminate** once it has enough information to give a final review — with a bounded iteration limit as a safety net against runaway loops.

Independent tool calls within a single planning step run in parallel for speed.

## Design decisions worth knowing

- **Permission boundary:** the agent can only ever access the specific repo/PR it was invoked on — `owner`/`repo`/`pull_number` are fixed by the calling code, not something the model can specify. This prevents scope drift by construction, not just by prompting.
- **Observability:** every planning step, tool call, and piece of reasoning is logged, so a human can inspect _why_ the agent made each decision, not just see its final output.
- **Model-graded evaluation:** the eval harness uses a separate Claude call as an impartial judge to check whether the agent's free-text review actually identified the _specific_ known bug — not brittle string matching.

## Architecture

src/
llm.ts - Claude API wrapper (tool-calling)
tools.ts - GitHub API tools + their schemas + dispatcher
agent.ts - the core plan/act/observe loop
logger.ts - step-by-step observability logging
index.ts - CLI entry point
eval/
testCases.ts - 6 known-bug PRs with ground-truth bug descriptions
runEval.ts - runs the agent against each PR and grades accuracy

## Setup

npm install
cp .env.example .env # add your ANTHROPIC_API_KEY and GITHUB_TOKEN

## Usage

npx tsx src/index.ts <owner> <repo> <pull_number> <head_ref>

## Run the evaluation

npx tsx eval/runEval.ts
