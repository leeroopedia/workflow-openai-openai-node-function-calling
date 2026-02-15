#!/usr/bin/env npx ts-node
/**
 * Responses API — Streaming Tools
 *
 * Demonstrates function calling with the newer Responses API using
 * `zodResponsesFunction()`. The Responses API uses a different request
 * format (`input` instead of `messages`) and streams typed events.
 *
 * Usage:
 *   npx ts-node examples/responses-api.ts
 *   # or
 *   npm run example:responses
 */

import { OpenAI } from "openai";
import { zodResponsesFunction } from "openai/helpers/zod";
import { z } from "zod";
import * as log from "../src/utils/logging";

const MODULE = "responses-api";

// Define tools using zodResponsesFunction (Responses API variant)
const Table = z.enum(["orders", "customers", "products"]);
const Column = z.enum([
  "id",
  "status",
  "expected_delivery_date",
  "delivered_at",
  "shipped_at",
  "ordered_at",
  "canceled_at",
]);
const Operator = z.enum(["=", ">", "<", "<=", ">=", "!="]);
const OrderBy = z.enum(["asc", "desc"]);

const Condition = z.object({
  column: Column,
  operator: Operator,
  value: z.union([z.string(), z.number(), z.object({ column_name: Column })]),
});

const QueryParams = z.object({
  table_name: Table,
  columns: z.array(Column),
  conditions: z.array(Condition),
  order_by: OrderBy,
});

async function main() {
  const client = new OpenAI();

  log.info(MODULE, "Starting Responses API streaming tools example");

  const tool = zodResponsesFunction({
    name: "query",
    parameters: QueryParams,
    description:
      "Execute a structured query against the database. Returns matching rows.",
  });

  const stream = client.responses.stream({
    model: "gpt-4o",
    input:
      "Look up all my orders in November of last year that were fulfilled but not delivered on time.",
    tools: [tool],
  });

  for await (const event of stream) {
    if (event.type === "response.output_item.added") {
      log.info(MODULE, `Output item added: ${event.item.type}`);
    }
    if (event.type === "response.function_call_arguments.delta") {
      process.stdout.write(event.delta);
    }
    if (event.type === "response.function_call_arguments.done") {
      console.log();
      log.info(MODULE, `Function call arguments complete: ${event.arguments}`);
    }
    if (event.type === "response.completed") {
      log.info(MODULE, "Response completed");
    }
  }
}

main().catch((err) => {
  log.error(MODULE, `Fatal error: ${err.message}`);
  process.exit(1);
});
