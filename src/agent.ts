import Anthropic from "@anthropic-ai/sdk";
import { askClaude } from "./llm";
import { toolDefinitions, executeTool } from "./tools";
import { logStep } from "./logger";

const SYSTEM_PROMPT = `You are a senior software engineer reviewing a GitHub pull request.

You have tools to inspect the PR: list which files changed, view a file's diff,
and read a file's full content for context. Use them as needed - don't guess
about code you haven't actually looked at.

Investigate thoroughly, but don't fetch content you don't need. Once you have
enough information, give your final review in this format for EACH issue found:

Problem: <what's wrong, one line>
Fix: <the concrete fix, one or two lines>
Impact: <why it matters, one line>

If you find no issues, say so plainly. When you're ready to give your final
review, do not call any more tools - just write the review as plain text.`;

export interface AgentContext {
  owner: string;
  repo: string;
  pull_number: number;
  head_ref: string;
}

const MAX_ITERATIONS = 8;

export async function reviewPullRequest(ctx: AgentContext): Promise<string> {
  const messages: Anthropic.MessageParam[] = [
    {
      role: "user",
      content: `Please review pull request #${ctx.pull_number} in ${ctx.owner}/${ctx.repo}.`,
    },
  ];

  for (let iteration = 1; iteration <= MAX_ITERATIONS; iteration++) {
    const response = await askClaude(SYSTEM_PROMPT, messages, toolDefinitions);

    logStep({
      iteration,
      thought: response.text,
      toolCalls: response.toolCalls.map((t) => ({
        name: t.name,
        input: t.input,
      })),
    });

    if (response.toolCalls.length === 0) {
      return response.text;
    }

    messages.push({
      role: "assistant",
      content: [
        ...(response.text
          ? [{ type: "text" as const, text: response.text }]
          : []),
        ...response.toolCalls.map((t) => ({
          type: "tool_use" as const,
          id: t.id,
          name: t.name,
          input: t.input,
        })),
      ],
    });

    const toolResults = await Promise.all(
      response.toolCalls.map(async (call) => {
        const result = await executeTool(call.name, call.input, ctx);
        return {
          type: "tool_result" as const,
          tool_use_id: call.id,
          content: result,
        };
      }),
    );

    messages.push({ role: "user", content: toolResults });
  }

  return "Agent did not converge on a final review within the iteration limit.";
}
