import "dotenv/config";
import { reviewPullRequest } from "../src/agent";
import { askClaude } from "../src/llm";
import { testCases } from "./testCases";

interface EvalResult {
  id: string;
  bugCategory: string;
  caught: boolean;
  agentReview: string;
  judgeReasoning: string;
}

async function judgeReview(
  agentReview: string,
  expectedBugDescription: string,
): Promise<{ caught: boolean; reasoning: string }> {
  const judgePrompt = `You are grading whether a code review correctly identified a specific known bug.

Known bug (ground truth): ${expectedBugDescription}

The review to grade:
${agentReview}

Did the review correctly identify this SPECIFIC bug (not just any issue)?
Respond in exactly this format, nothing else:
VERDICT: YES or NO
REASONING: <one sentence>`;

  const response = await askClaude(
    "You are a strict, impartial grader. Be precise about whether the specific bug was identified, not just whether *an* issue was found.",
    [{ role: "user", content: judgePrompt }],
    [],
  );

  const caught = /VERDICT:\s*YES/i.test(response.text);
  const reasoningMatch = response.text.match(/REASONING:\s*(.+)/i);
  const reasoning = reasoningMatch ? reasoningMatch[1].trim() : response.text;

  return { caught, reasoning };
}

async function runEval() {
  const results: EvalResult[] = [];

  for (const testCase of testCases) {
    console.log(`\n=== Running: ${testCase.id} ===`);

    const agentReview = await reviewPullRequest({
      owner: testCase.owner,
      repo: testCase.repo,
      pull_number: testCase.pull_number,
      head_ref: testCase.head_ref,
    });

    const judgment = await judgeReview(
      agentReview,
      testCase.expectedBugDescription,
    );

    console.log(
      `Caught: ${judgment.caught ? "YES" : "NO"} - ${judgment.reasoning}`,
    );

    results.push({
      id: testCase.id,
      bugCategory: testCase.bugCategory,
      caught: judgment.caught,
      agentReview,
      judgeReasoning: judgment.reasoning,
    });
  }

  const caughtCount = results.filter((r) => r.caught).length;
  const accuracy = ((caughtCount / results.length) * 100).toFixed(1);

  console.log(`\n\n=== EVAL SUMMARY ===`);
  console.log(`Accuracy: ${caughtCount}/${results.length} (${accuracy}%)\n`);
  results.forEach((r) => {
    console.log(
      `${r.caught ? "PASS" : "FAIL"}  ${r.id.padEnd(28)} ${r.judgeReasoning}`,
    );
  });

  return results;
}

runEval().catch((err) => {
  console.error("Eval run failed:", err);
  process.exit(1);
});
