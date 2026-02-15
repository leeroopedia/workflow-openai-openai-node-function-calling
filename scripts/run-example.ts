#!/usr/bin/env npx ts-node
/**
 * Entry point for running function calling examples.
 *
 * Usage:
 *   npx ts-node scripts/run-example.ts                # default: automated-zod
 *   npx ts-node scripts/run-example.ts --example manual-loop
 *   npx ts-node scripts/run-example.ts --example automated-zod
 *   npx ts-node scripts/run-example.ts --example automated-plain
 *   npx ts-node scripts/run-example.ts --example responses-api
 *   npx ts-node scripts/run-example.ts --help
 */

import { execSync } from "child_process";
import path from "path";

const EXAMPLES = [
  "manual-loop",
  "automated-zod",
  "automated-plain",
  "responses-api",
] as const;

type ExampleName = (typeof EXAMPLES)[number];

function printHelp(): void {
  console.log(`
OpenAI Function Calling — Example Runner

Usage:
  npx ts-node scripts/run-example.ts [--example <name>] [--help]

Available examples:
  manual-loop       DIY function calling loop (Step-by-step control)
  automated-zod     Automated runTools() with Zod schemas (Recommended)
  automated-plain   Automated runTools() with plain JSON Schema
  responses-api     Responses API streaming tools

Options:
  --example <name>  Which example to run (default: automated-zod)
  --help            Show this help message

Environment:
  OPENAI_API_KEY    Required. Your OpenAI API key.
`);
}

function main(): void {
  const args = process.argv.slice(2);

  if (args.includes("--help") || args.includes("-h")) {
    printHelp();
    process.exit(0);
  }

  let example: ExampleName = "automated-zod";
  const exampleIdx = args.indexOf("--example");
  if (exampleIdx !== -1 && args[exampleIdx + 1]) {
    const requested = args[exampleIdx + 1] as ExampleName;
    if (!EXAMPLES.includes(requested)) {
      console.error(
        `Unknown example: "${requested}". Available: ${EXAMPLES.join(", ")}`
      );
      process.exit(1);
    }
    example = requested;
  }

  if (!process.env.OPENAI_API_KEY) {
    console.error(
      "Error: OPENAI_API_KEY environment variable is required.\n" +
        "Set it with: export OPENAI_API_KEY=sk-..."
    );
    process.exit(1);
  }

  const examplePath = path.resolve(__dirname, "..", "examples", `${example}.ts`);
  console.log(`Running example: ${example}\n`);

  try {
    execSync(`npx ts-node ${examplePath}`, {
      stdio: "inherit",
      env: process.env,
    });
  } catch {
    process.exit(1);
  }
}

main();
