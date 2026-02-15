#!/usr/bin/env npx ts-node
/**
 * Manual Function Calling Loop
 *
 * Demonstrates the DIY approach to function calling: you check for tool_calls
 * in each response, execute the matching function, append the result, and
 * loop until the model returns a final text response.
 *
 * Usage:
 *   npx ts-node examples/manual-loop.ts
 *   # or
 *   npm run example:manual
 */

import OpenAI from "openai";
import { ChatCompletionMessageParam } from "openai/resources/chat";
import { rawToolDefinitions, dispatchToolCall } from "../src/tools";
import * as log from "../src/utils/logging";

const MODULE = "manual-loop";

async function main() {
  const openai = new OpenAI(); // reads OPENAI_API_KEY from env

  const messages: ChatCompletionMessageParam[] = [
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
  ];

  log.info(MODULE, "Starting manual function calling loop");
  log.info(MODULE, `User: ${messages[1]!.content}`);

  let iterations = 0;
  const maxIterations = 10;

  while (iterations < maxIterations) {
    iterations++;
    log.info(MODULE, `API call #${iterations}`);

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages,
      tools: rawToolDefinitions,
    });

    const choice = completion.choices[0]!;
    const message = choice.message;

    // Append the assistant message to the conversation
    messages.push(message);

    // If there are no tool calls, we have the final response
    if (!message.tool_calls || message.tool_calls.length === 0) {
      log.info(MODULE, "Model produced final text response");
      console.log("\n--- Final Response ---");
      console.log(message.content);
      return;
    }

    // Process each tool call
    for (const toolCall of message.tool_calls) {
      const { name, arguments: args } = toolCall.function;
      log.info(MODULE, `Tool call: ${name}(${args})`);

      const result = await dispatchToolCall(name, args);
      log.debug(MODULE, `Tool result: ${result.slice(0, 200)}`);

      // Append the tool result to the conversation
      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: result,
      });
    }
  }

  log.warn(MODULE, `Reached max iterations (${maxIterations}) without final response`);
}

main().catch((err) => {
  log.error(MODULE, `Fatal error: ${err.message}`);
  process.exit(1);
});
