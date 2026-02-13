import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sshManager } from "../ssh.js";
import { successResult, errorResult } from "../helpers.js";

export function registerWriteFile(server: McpServer) {
    server.registerTool(
        "write_file",
        {
            description: "Write content to a file on the VPS (creates or overwrites)",
            inputSchema: {
                path: z.string().describe("Absolute path to the file on the VPS"),
                content: z.string().describe("Content to write to the file"),
                create_dirs: z
                    .boolean()
                    .optional()
                    .default(false)
                    .describe("Create parent directories if they don't exist"),
            },
        },
        async ({ path, content, create_dirs }) => {
            try {
                if (create_dirs) {
                    const dir = path.substring(0, path.lastIndexOf("/"));
                    await sshManager.runCommand(`mkdir -p "${dir}"`);
                }

                await sshManager.writeFile(path, content);

                return successResult(
                    `Successfully wrote ${content.length} bytes to ${path}`
                );
            } catch (error) {
                return errorResult(error);
            }
        }
    );
}
