# Eval Run: 6/6 (100%) on agent-eval-fixtures

Full evaluation harness run against the 6 known-bug test cases in
[agent-eval-fixtures](https://github.com/Acekingcoder/agent-eval-fixtures).
Each test case is a real GitHub PR with exactly one known bug; a separate
Claude call acts as an impartial judge, grading whether the agent's review
correctly identified the SPECIFIC bug (not just any issue).

## Command

npx tsx eval/runEval.ts

## Result

=== EVAL SUMMARY ===
Accuracy: 6/6 (100.0%)

PASS bug-1-missing-await The review correctly identified both missing await keywords
PASS bug-2-no-error-handling The review explicitly identified findByIdAndUpdate is not awaited
PASS bug-3-race-condition The review identified the check-then-act race condition pattern
PASS bug-4-n-plus-one The review correctly identified the N+1 query problem
PASS bug-5-no-validation The review identified missing input validation on required fields
PASS bug-6-listener-leak The review identified the listener accumulating without removal
