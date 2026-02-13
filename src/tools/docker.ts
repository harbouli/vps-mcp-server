import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sshManager } from "../ssh.js";
import { successResult, errorResult } from "../helpers.js";

export function registerDocker(server: McpServer) {
    server.registerTool(
        "docker",
        {
            description: "Manage Docker containers (list, start, stop, logs, stats)",
            inputSchema: {
                action: z
                    .enum(["ps", "start", "stop", "restart", "logs", "stats", "images"])
                    .describe("Docker action to perform"),
                container: z
                    .string()
                    .optional()
                    .describe(
                        "Container name or ID (required for start/stop/restart/logs)"
                    ),
                log_lines: z
                    .number()
                    .optional()
                    .default(50)
                    .describe("Number of log lines (for 'logs' action)"),
            },
        },
        async ({ action, container, log_lines }) => {
            try {
                let cmd: string;

                switch (action) {
                    case "ps":
                        cmd =
                            "docker ps -a --format 'table {{.Names}}\t{{.Status}}\t{{.Image}}\t{{.Ports}}'";
                        break;
                    case "images":
                        cmd =
                            "docker images --format 'table {{.Repository}}\t{{.Tag}}\t{{.Size}}'";
                        break;
                    case "stats":
                        cmd =
                            "docker stats --no-stream --format 'table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}'";
                        break;
                    case "logs":
                        if (!container)
                            throw new Error("Container name is required for logs");
                        cmd = `docker logs --tail ${log_lines} ${container}`;
                        break;
                    default:
                        if (!container)
                            throw new Error(
                                `Container name is required for ${action}`
                            );
                        cmd = `docker ${action} ${container}`;
                }

                const result = await sshManager.runCommand(cmd, 15000);

                return successResult(
                    result.stdout ||
                    result.stderr ||
                    `Docker ${action} completed.`
                );
            } catch (error) {
                return errorResult(error);
            }
        }
    );
}
