#!/usr/bin/env npx ts-node
/**
 * Automated Function Calling without Zod
 *
 * Uses the SDK's `runTools()` helper with plain JSON Schema tool
 * definitions and a `parse: JSON.parse` function. The SDK still
 * handles the conversation loop automatically, but parameters are
 * not schema-validated at runtime (only JSON-parsed).
 *
 * Usage:
 *   npx ts-node examples/automated-plain.ts
 *   # or
 *   npm run example:plain
 */

import OpenAI from "openai";
import { createPlainTools } from "../src/tools";
import * as log from "../src/utils/logging";

const MODULE = "automated-plain";

async function main() {
  const openai = new OpenAI();

  log.info(MODULE, "Starting automated function calling with plain tools");

  const runner = openai.beta.chat.completions
    .runTools({
      model: "gpt-4o",
      stream: true,
      tools: createPlainTools(),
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
    .on("functionCall", (call) => {
      log.info(MODULE, `Tool call: ${call.name}(${call.arguments})`);
    })
    .on("functionCallResult", (result) => {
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
