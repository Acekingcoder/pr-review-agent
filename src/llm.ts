import Anthropic from "@anthropic-ai/sdk";

// This wraps the raw Claude API so the rest of our agent doesn't need
// to know the details of the API shape - it just calls `askClaude()`.
const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface ToolDefinition {
  name: string;
  description: string;
  input_schema: Record<string, any>;
}

export interface LLMResponse {
  // The model's reasoning/text, if any
  text: string;
  // Any tool calls the model wants to make - empty if it's done
  toolCalls: { id: string; name: string; input: any }[];
  stopReason: string;
}

/**
 * Sends the current conversation (including tool results so far) to Claude,
 * along with the list of tools it's allowed to use, and returns what it wants
 * to do next: either call a tool, or give a final answer.
 */
export async function askClaude(
  systemPrompt: string,
  messages: Anthropic.MessageParam[],
  tools: ToolDefinition[]
): Promise<LLMResponse> {
  const response = await client.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 2048,
    system: systemPrompt,
    messages,
    tools,
  });

  const text = response.content
    .filter((block) => block.type === "text")
    .map((block: any) => block.text)
    .join("\n");

  const toolCalls = response.content
    .filter((block) => block.type === "tool_use")
    .map((block: any) => ({ id: block.id, name: block.name, input: block.input }));

  return { text, toolCalls, stopReason: response.stop_reason ?? "" };
}
