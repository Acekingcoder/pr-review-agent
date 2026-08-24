import "dotenv/config";
import { reviewPullRequest } from "./agent";

/**
 * Entry point - run with:
 *   npx ts-node src/index.ts <owner> <repo> <pull_number> <head_ref>
 *
 * Example:
 *   npx ts-node src/index.ts facebook react 12345 some-branch
 */
async function main() {
  const [owner, repo, pullNumberStr, head_ref] = process.argv.slice(2);

  if (!owner || !repo || !pullNumberStr || !head_ref) {
    console.error(
      "Usage: npx ts-node src/index.ts <owner> <repo> <pull_number> <head_ref>",
    );
    process.exit(1);
  }

  const pull_number = parseInt(pullNumberStr, 10);

  console.log(`Reviewing PR #${pull_number} in ${owner}/${repo}...\n`);

  const review = await reviewPullRequest({
    owner,
    repo,
    pull_number,
    head_ref,
  });

  console.log("\n=== FINAL REVIEW ===\n");
  console.log(review);
}

main().catch((err) => {
  console.error("Agent failed:", err);
  process.exit(1);
});
