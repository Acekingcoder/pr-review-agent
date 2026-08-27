export interface TestCase {
  id: string;
  owner: string;
  repo: string;
  pull_number: number;
  head_ref: string;
  bugCategory: string;
  expectedBugDescription: string;
}

const owner = "Acekingcoder";
const repo = "agent-eval-fixtures";

export const testCases: TestCase[] = [
  {
    id: "bug-1-missing-await",
    owner,
    repo,
    pull_number: 1,
    head_ref: "bug-1-missing-await",
    bugCategory: "missing-await",
    expectedBugDescription:
      "Order.findById and order.save() are called without await, so the function returns success before the database write actually completes (or before the order is even fetched).",
  },
  {
    id: "bug-2-no-error-handling",
    owner,
    repo,
    pull_number: 2,
    head_ref: "bug-2-no-error-handling",
    bugCategory: "no-error-handling",
    expectedBugDescription:
      "The endpoint calls Rider.findByIdAndUpdate without awaiting it and without any try/catch, so a failure is never caught and the response always claims success.",
  },
  {
    id: "bug-3-race-condition",
    owner,
    repo,
    pull_number: 3,
    head_ref: "bug-3-race-condition",
    bugCategory: "race-condition",
    expectedBugDescription:
      "The order's status is read, then written back separately (check-then-act), which is not atomic - concurrent requests could both pass the pending check before either write lands, causing a double-assignment.",
  },
  {
    id: "bug-4-n-plus-one",
    owner,
    repo,
    pull_number: 4,
    head_ref: "bug-4-n-plus-one",
    bugCategory: "n-plus-one-query",
    expectedBugDescription:
      "Rider.findById is called inside a loop over orders, issuing one database query per order instead of a single batched query, causing an N+1 query problem.",
  },
  {
    id: "bug-5-no-validation",
    owner,
    repo,
    pull_number: 5,
    head_ref: "bug-5-no-validation",
    bugCategory: "missing-validation",
    expectedBugDescription:
      "The order is created directly from request body fields (customerId, amount, deliveryAddress) with no validation - amount is not checked for being a positive number and required fields are not checked for presence.",
  },
  {
    id: "bug-6-listener-leak",
    owner,
    repo,
    pull_number: 6,
    head_ref: "bug-6-listener-leak",
    bugCategory: "listener-leak",
    expectedBugDescription:
      "socket.on('locationUpdate', ...) is attached without first removing any existing listener, so repeated calls (e.g. on reconnect) stack duplicate listeners on the same socket, causing events to fire multiple times.",
  },
];
