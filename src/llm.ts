import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface ToolDefinition {
  name: string;
  description: string;
  input_schema: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export interface LLMResponse {
  text: string;

  toolCalls: { id: string; name: string; input: any }[];
  stopReason: string;
}

export async function askClaude(
  systemPrompt: string,
  messages: Anthropic.MessageParam[],
  tools: ToolDefinition[],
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
    .map((block: any) => ({
      id: block.id,
      name: block.name,
      input: block.input,
    }));

  return { text, toolCalls, stopReason: response.stop_reason ?? "" };
}
