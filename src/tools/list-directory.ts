import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sshManager } from "../ssh.js";
import { successResult, errorResult } from "../helpers.js";

export function registerListDirectory(server: McpServer) {
    server.registerTool(
        "list_directory",
        {
            description: "List files and directories at a given path on the VPS",
            inputSchema: {
                path: z
                    .string()
                    .optional()
                    .default("/")
                    .describe("Directory path to list (default: /)"),
                show_hidden: z
                    .boolean()
                    .optional()
                    .default(false)
                    .describe("Include hidden files (dotfiles)"),
                long_format: z
                    .boolean()
                    .optional()
                    .default(true)
                    .describe("Show detailed info (permissions, size, date)"),
            },
        },
        async ({ path, show_hidden, long_format }) => {
            try {
                let flags = "";
                if (long_format) flags += "l";
                if (show_hidden) flags += "a";
                flags += "h"; // human-readable sizes

                const cmd = `ls -${flags} "${path}"`;
                const result = await sshManager.runCommand(cmd);

                return successResult(result.stdout || result.stderr);
            } catch (error) {
                return errorResult(error);
            }
        }
    );
}
