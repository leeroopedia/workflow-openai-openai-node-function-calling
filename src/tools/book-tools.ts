/**
 * Tool definitions for the book database.
 *
 * Provides both Zod-based (type-safe, auto-parsed) and plain JSON Schema
 * tool definitions that can be used with the OpenAI SDK's function calling.
 */

import { z } from "zod";
import { zodFunction } from "openai/helpers/zod";
import { RunnableToolFunction } from "openai/lib/RunnableFunction";
import { listBooks, searchBooks, getBook } from "../services/book-database";

// ---------------------------------------------------------------------------
// Zod schemas for tool parameters
// ---------------------------------------------------------------------------

export const ListBooksParams = z.object({
  genre: z.enum([
    "mystery",
    "nonfiction",
    "memoir",
    "romance",
    "historical",
  ]),
});
export type ListBooksParams = z.infer<typeof ListBooksParams>;

export const SearchBooksParams = z.object({
  name: z.string(),
});
export type SearchBooksParams = z.infer<typeof SearchBooksParams>;

export const GetBookParams = z.object({
  id: z.string(),
});
export type GetBookParams = z.infer<typeof GetBookParams>;

// ---------------------------------------------------------------------------
// Zod-based tool definitions (for use with zodFunction + runTools)
// ---------------------------------------------------------------------------

export function createZodTools() {
  return [
    zodFunction({
      name: "listBooks",
      parameters: ListBooksParams,
      function: ({ genre }: ListBooksParams) => listBooks(genre),
      description:
        "List books by genre. Returns a list of book names and IDs.",
    }),
    zodFunction({
      name: "searchBooks",
      parameters: SearchBooksParams,
      function: ({ name }: SearchBooksParams) => searchBooks(name),
      description:
        "Search books by name. Returns a list of matching book names and IDs.",
    }),
    zodFunction({
      name: "getBook",
      parameters: GetBookParams,
      function: ({ id }: GetBookParams) => getBook(id),
      description:
        "Get a book's detailed information by ID. Use searchBooks first to find the ID.",
    }),
  ];
}

// ---------------------------------------------------------------------------
// Plain JSON Schema tool definitions (for use without Zod)
// ---------------------------------------------------------------------------

export function createPlainTools(): RunnableToolFunction<any>[] {
  return [
    {
      type: "function",
      function: {
        name: "listBooks",
        description:
          "List books by genre. Returns a list of book names and IDs.",
        parameters: {
          type: "object",
          properties: {
            genre: {
              type: "string",
              enum: [
                "mystery",
                "nonfiction",
                "memoir",
                "romance",
                "historical",
              ],
            },
          },
          required: ["genre"],
        },
        function: (args: { genre: string }) => listBooks(args.genre),
        parse: JSON.parse,
      },
    } as RunnableToolFunction<{ genre: string }>,
    {
      type: "function",
      function: {
        name: "searchBooks",
        description:
          "Search books by name. Returns a list of matching book names and IDs.",
        parameters: {
          type: "object",
          properties: {
            name: { type: "string" },
          },
          required: ["name"],
        },
        function: (args: { name: string }) => searchBooks(args.name),
        parse: JSON.parse,
      },
    } as RunnableToolFunction<{ name: string }>,
    {
      type: "function",
      function: {
        name: "getBook",
        description:
          "Get a book's detailed information by ID. Use searchBooks first to find the ID.",
        parameters: {
          type: "object",
          properties: {
            id: { type: "string" },
          },
          required: ["id"],
        },
        function: (args: { id: string }) => getBook(args.id),
        parse: JSON.parse,
      },
    } as RunnableToolFunction<{ id: string }>,
  ];
}

// ---------------------------------------------------------------------------
// Raw Chat Completions tool format (for manual loop)
// ---------------------------------------------------------------------------

export const rawToolDefinitions: Array<{
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}> = [
  {
    type: "function",
    function: {
      name: "listBooks",
      description:
        "List books by genre. Returns a list of book names and IDs.",
      parameters: {
        type: "object",
        properties: {
          genre: {
            type: "string",
            enum: [
              "mystery",
              "nonfiction",
              "memoir",
              "romance",
              "historical",
            ],
          },
        },
        required: ["genre"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "searchBooks",
      description:
        "Search books by name. Returns a list of matching book names and IDs.",
      parameters: {
        type: "object",
        properties: {
          name: { type: "string" },
        },
        required: ["name"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "getBook",
      description:
        "Get a book's detailed information by ID. Use searchBooks first to find the ID.",
      parameters: {
        type: "object",
        properties: {
          id: { type: "string" },
        },
        required: ["id"],
      },
    },
  },
];

/**
 * Dispatch a tool call by name. Used in the manual function calling loop.
 */
export async function dispatchToolCall(
  name: string,
  args: string
): Promise<string> {
  const parsed = JSON.parse(args);
  switch (name) {
    case "listBooks":
      return JSON.stringify(await listBooks(parsed.genre));
    case "searchBooks":
      return JSON.stringify(await searchBooks(parsed.name));
    case "getBook":
      return JSON.stringify(await getBook(parsed.id));
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}
