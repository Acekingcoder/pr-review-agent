import { Octokit } from "@octokit/rest";
import { ToolDefinition } from "./llm";

const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });

interface RepoRef {
  owner: string;
  repo: string;
  pull_number: number;
}

async function listChangedFiles({ owner, repo, pull_number }: RepoRef) {
  const { data } = await octokit.pulls.listFiles({ owner, repo, pull_number });
  return data.map((f) => ({
    filename: f.filename,
    status: f.status,
    additions: f.additions,
    deletions: f.deletions,
  }));
}

async function getDiff(
  { owner, repo, pull_number }: RepoRef,
  filename: string,
) {
  const { data } = await octokit.pulls.listFiles({ owner, repo, pull_number });
  const match = data.find((f) => f.filename === filename);
  return (
    match?.patch ??
    `No diff available for ${filename} (possibly a binary file).`
  );
}

async function getFileContent(
  owner: string,
  repo: string,
  path: string,
  ref: string,
) {
  const { data } = await octokit.repos.getContent({ owner, repo, path, ref });
  if (Array.isArray(data) || data.type !== "file") {
    return `Path is not a file: ${path}`;
  }
  return Buffer.from(data.content, "base64").toString("utf-8");
}

export const toolDefinitions: ToolDefinition[] = [
  {
    name: "list_changed_files",
    description:
      "List all files changed in the pull request, with addition/deletion counts.",
    input_schema: { type: "object", properties: {}, required: [] },
  },
  {
    name: "get_diff",
    description: "Get the diff (patch) for a specific changed file in the PR.",
    input_schema: {
      type: "object",
      properties: {
        filename: {
          type: "string",
          description: "Path of the file to get the diff for.",
        },
      },
      required: ["filename"],
    },
  },
  {
    name: "get_file_content",
    description:
      "Get the FULL content of a file at the PR's head commit, for context beyond just the diff.",
    input_schema: {
      type: "object",
      properties: {
        path: { type: "string", description: "Path of the file to read." },
      },
      required: ["path"],
    },
  },
];

export async function executeTool(
  name: string,
  input: any,
  ctx: RepoRef & { head_ref: string },
): Promise<string> {
  switch (name) {
    case "list_changed_files": {
      const files = await listChangedFiles(ctx);
      return JSON.stringify(files, null, 2);
    }
    case "get_diff": {
      return await getDiff(ctx, input.filename);
    }
    case "get_file_content": {
      return await getFileContent(
        ctx.owner,
        ctx.repo,
        input.path,
        ctx.head_ref,
      );
    }
    default:
      return `Unknown tool: ${name}`;
  }
}
