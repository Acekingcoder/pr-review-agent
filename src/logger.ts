interface StepLog {
  iteration: number;
  thought: string;
  toolCalls: { name: string; input: any }[];
}

export function logStep(step: StepLog) {
  console.log(`\n--- Iteration ${step.iteration} ---`);
  if (step.thought) {
    console.log(`Reasoning: ${step.thought}`);
  }
  if (step.toolCalls.length > 0) {
    step.toolCalls.forEach((call) => {
      console.log(`Tool call: ${call.name}(${JSON.stringify(call.input)})`);
    });
  } else {
    console.log("No further tool calls - agent is finalizing its answer.");
  }
}
