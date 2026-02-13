import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sshManager } from "../ssh.js";
import { successResult, errorResult } from "../helpers.js";

export function registerRunCommand(server: McpServer) {
    server.registerTool(
        "run_command",
        {
            description: "Execute a shell command on the VPS via SSH",
            inputSchema: {
                command: z.string().describe("The shell command to execute"),
                timeout: z
                    .number()
                    .optional()
                    .default(30000)
                    .describe("Timeout in milliseconds (default: 30000)"),
                working_directory: z
                    .string()
                    .optional()
                    .describe("Directory to run the command in"),
            },
        },
        async ({ command, timeout, working_directory }) => {
            try {
                const cmd = working_directory
                    ? `cd ${working_directory} && ${command}`
                    : command;

                const result = await sshManager.runCommand(cmd, timeout);

                return successResult(
                    JSON.stringify(
                        {
                            exit_code: result.code,
                            stdout: result.stdout,
                            stderr: result.stderr,
                        },
                        null,
                        2
                    )
                );
            } catch (error) {
                return errorResult(error);
            }
        }
    );
}
