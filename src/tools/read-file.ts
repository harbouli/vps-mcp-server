import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sshManager } from "../ssh.js";
import { successResult, errorResult } from "../helpers.js";

export function registerReadFile(server: McpServer) {
    server.registerTool(
        "read_file",
        {
            description: "Read the contents of a file on the VPS",
            inputSchema: {
                path: z.string().describe("Absolute path to the file on the VPS"),
                max_lines: z
                    .number()
                    .optional()
                    .describe(
                        "Max number of lines to return (reads entire file if omitted)"
                    ),
            },
        },
        async ({ path, max_lines }) => {
            try {
                let content = await sshManager.readFile(path);

                if (max_lines) {
                    const lines = content.split("\n");
                    content = lines.slice(0, max_lines).join("\n");
                    if (lines.length > max_lines) {
                        content += `\n... (${lines.length - max_lines} more lines)`;
                    }
                }

                return successResult(content);
            } catch (error) {
                return errorResult(error);
            }
        }
    );
}
