import type { ToolResult } from "./types.js";

export function successResult(text: string): ToolResult {
    return {
        content: [{ type: "text" as const, text }],
    };
}

export function errorResult(error: unknown): ToolResult {
    const message =
        error instanceof Error ? error.message : String(error);
    return {
        content: [{ type: "text" as const, text: `Error: ${message}` }],
        isError: true,
    };
}
