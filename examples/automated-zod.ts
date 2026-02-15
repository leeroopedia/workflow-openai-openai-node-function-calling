#!/usr/bin/env npx ts-node
/**
 * Automated Function Calling with Zod (Recommended)
 *
 * Uses the SDK's `runTools()` helper with `zodFunction()` to define
 * type-safe tools. The SDK automatically:
 *   1. Parses and validates tool arguments against the Zod schema
 *   2. Calls your function with typed arguments
 *   3. Feeds results back to the model
 *   4. Loops until the model produces a final text response
 *
 * Usage:
 *   npx ts-node examples/automated-zod.ts
 *   # or
 *   npm run example:zod
 */

import OpenAI from "openai";
import { createZodTools } from "../src/tools";
import * as log from "../src/utils/logging";

const MODULE = "automated-zod";

async function main() {
  const openai = new OpenAI();

  log.info(MODULE, "Starting automated function calling with Zod tools");

  const runner = openai.beta.chat.completions
    .runTools({
      model: "gpt-4o",
      stream: true,
      tools: createZodTools(),
      messages: [
        {
          role: "system",
          content:
            "You are a helpful librarian assistant. Use the available tools to look up books and answer the user's questions.",
        },
        {
          role: "user",
          content:
            "I really enjoyed reading To Kill a Mockingbird, could you recommend me a book that is similar and tell me why?",
        },
      ],
    })
    .on("message", (msg: any) => {
      if (msg.role === "assistant" && msg.tool_calls) {
        for (const tc of msg.tool_calls) {
          log.info(MODULE, `Tool call: ${tc.function.name}(${tc.function.arguments})`);
        }
      }
    })
    .on("functionCallResult", (result: string) => {
      log.debug(MODULE, `Tool result: ${result.slice(0, 200)}`);
    })
    .on("content", (delta: string) => process.stdout.write(delta));

  const finalCompletion = await runner.finalChatCompletion();

  console.log("\n");
  log.info(MODULE, "Done. Full conversation had " + runner.messages.length + " messages.");
  log.info(
    MODULE,
    "Finish reason: " + finalCompletion.choices[0]?.finish_reason
  );
}

main().catch((err) => {
  log.error(MODULE, `Fatal error: ${err.message}`);
  process.exit(1);
});
