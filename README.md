# OpenAI Function Calling (Tool Use)

> Enable language models to call your application's functions, with the SDK handling argument parsing, execution, and multi-turn conversation loops automatically.

## Overview

### What is this?

Function calling lets an OpenAI model decide _when_ and _how_ to use functions you define. You describe your tools (name, description, parameter schema), the model chooses which to call based on the user's request, and your code executes the actual logic. The model then incorporates the results into its response. This project demonstrates the complete workflow using the official OpenAI Node.js SDK.

### Why use this?

Without function calling, you would need to manually parse the model's free-form text output to extract structured actions, build fragile regex-based dispatchers, and manage the back-and-forth conversation yourself. Function calling provides a reliable, structured interface between the model and your application — the model returns validated JSON arguments, and the SDK can automate the entire execution loop.

### When to use this?

Use function calling when the model needs to interact with external systems during a conversation:

**Example use cases:**
- Querying a database based on a user's natural language question
- Calling internal APIs (booking systems, inventory, CRM)
- Performing calculations or data lookups the model can't do alone
- Multi-step workflows where the model orchestrates several tool calls

---

## Quick Start

### Prerequisites

- Node.js 18+ (LTS recommended)
- An [OpenAI API key](https://platform.openai.com/api-keys)

### Installation

```bash
git clone https://github.com/leeroopedia/workflow-openai-openai-node-function-calling.git
cd workflow-openai-openai-node-function-calling
npm install
```

### Set your API key

```bash
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY
export OPENAI_API_KEY=sk-your-key-here
```

### Run an example

```bash
# Recommended: automated loop with Zod type safety
npm run example:zod

# Or pick a specific approach
npm run example:manual       # DIY manual loop
npm run example:plain        # Automated loop, plain JSON Schema
npm run example:responses    # Responses API streaming tools
```

---

## Project Structure

```
workflow-openai-openai-node-function-calling/
├── README.md
├── package.json
├── tsconfig.json
├── .env.example                 # Environment variable template
├── .gitignore
├── src/
│   ├── tools/                   # Tool definitions (schemas + dispatch)
│   │   ├── index.ts             # Public exports
│   │   └── book-tools.ts        # Zod, plain, and raw tool definitions
│   ├── services/                # Business logic / external integrations
│   │   └── book-database.ts     # Simulated book database
│   └── utils/
│       └── logging.ts           # Structured logging helper
├── examples/
│   ├── manual-loop.ts           # Step-by-step DIY function calling
│   ├── automated-zod.ts         # runTools() with zodFunction (recommended)
│   ├── automated-plain.ts       # runTools() with plain JSON Schema
│   └── responses-api.ts         # Responses API streaming tools
└── scripts/
    └── run-example.ts           # CLI entry point to run any example
```

**Why this structure?** The workflow demonstrates multiple approaches to the same pattern (manual vs. automated, Zod vs. plain, Chat Completions vs. Responses API), so the code is organized with shared tool definitions in `src/tools/` and self-contained examples in `examples/`. The `src/services/` layer isolates the simulated database, making it straightforward to swap in a real data source.

---

## Configuration

All examples read configuration from environment variables:

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | Your OpenAI API key | Yes |
| `OPENAI_ORG_ID` | Organization ID (multi-org accounts) | No |
| `OPENAI_PROJECT_ID` | Project ID for usage tracking | No |

The model is set to `gpt-4o` by default in each example. Edit the `model` parameter in any example file to use a different model.

---

## Detailed Usage

### Approach 1: Manual Function Calling Loop

Full control over every step. You inspect each response for `tool_calls`, dispatch them, and loop.

```bash
npm run example:manual
```

**How it works:**
1. Send messages + tool definitions to `chat.completions.create`
2. Check `message.tool_calls` in the response
3. For each tool call, execute your function and append a `tool` role message
4. Repeat until the model returns a text response (no tool calls)

See [`examples/manual-loop.ts`](examples/manual-loop.ts).

### Approach 2: Automated with Zod (Recommended)

The SDK's `runTools()` helper handles the entire loop. Zod schemas provide compile-time type safety and runtime validation of tool arguments.

```bash
npm run example:zod
```

**How it works:**
1. Define tools with `zodFunction({ name, parameters, function, description })`
2. Call `chat.completions.runTools({ model, tools, messages, stream: true })`
3. The SDK parses arguments, calls your function, feeds results back, and loops
4. Await `runner.finalChatCompletion()` for the final response

See [`examples/automated-zod.ts`](examples/automated-zod.ts).

### Approach 3: Automated with Plain JSON Schema

Same `runTools()` loop, but tool parameters are defined as raw JSON Schema objects with `parse: JSON.parse`. No compile-time type checking of arguments.

```bash
npm run example:plain
```

See [`examples/automated-plain.ts`](examples/automated-plain.ts).

### Approach 4: Responses API Streaming

Uses the newer Responses API (`client.responses.stream`) with `zodResponsesFunction()`. The Responses API has a different request shape (`input` instead of `messages`) and streams typed server events.

```bash
npm run example:responses
```

See [`examples/responses-api.ts`](examples/responses-api.ts).

### Using the CLI runner

```bash
npx ts-node scripts/run-example.ts --help
npx ts-node scripts/run-example.ts --example manual-loop
npx ts-node scripts/run-example.ts --example automated-zod
```

---

## How Function Calling Works

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  Define Tools    │────▶│  Send Request   │────▶│  Model Response │
│  (schemas +      │     │  (messages +     │     │                 │
│   implementations)│     │   tools)         │     │                 │
└─────────────────┘     └─────────────────┘     └────────┬────────┘
                                                         │
                                              ┌──────────┴──────────┐
                                              │   Has tool_calls?   │
                                              └──────────┬──────────┘
                                                    │         │
                                                   Yes        No
                                                    │         │
                                              ┌─────▼─────┐   │
                                              │  Execute   │   │
                                              │  Functions │   │
                                              └─────┬─────┘   │
                                                    │         │
                                              ┌─────▼─────┐   │
                                              │  Append    │   │
                                              │  Results   │   │
                                              └─────┬─────┘   │
                                                    │         │
                                                    ▼         ▼
                                              Send again   Final text
                                              to model     response
```

---

## Development

### Type checking

```bash
npx tsc --noEmit
```

### Build

```bash
npm run build
```

---

## References

- [OpenAI Node.js SDK](https://github.com/openai/openai-node) — source SDK this workflow is based on
- [Function Calling Guide](https://platform.openai.com/docs/guides/function-calling) — official OpenAI documentation
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference) — full API reference

---

## License

MIT
