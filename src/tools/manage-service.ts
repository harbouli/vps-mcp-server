import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sshManager } from "../ssh.js";
import { successResult, errorResult } from "../helpers.js";

export function registerManageService(server: McpServer) {
    server.registerTool(
        "manage_service",
        {
            description:
                "Manage systemd services on the VPS (start, stop, restart, status, enable, disable)",
            inputSchema: {
                service: z
                    .string()
                    .describe("Name of the systemd service (e.g., nginx, docker)"),
                action: z
                    .enum([
                        "start",
                        "stop",
                        "restart",
                        "reload",
                        "status",
                        "enable",
                        "disable",
                        "logs",
                    ])
                    .describe("Action to perform on the service"),
                log_lines: z
                    .number()
                    .optional()
                    .default(50)
                    .describe("Number of log lines to show (only for 'logs' action)"),
            },
        },
        async ({ service, action, log_lines }) => {
            try {
                let cmd: string;

                if (action === "logs") {
                    cmd = `sudo journalctl -u ${service} --no-pager -n ${log_lines}`;
                } else if (action === "status") {
                    cmd = `sudo systemctl status ${service} --no-pager`;
                } else {
                    cmd = `sudo systemctl ${action} ${service}`;
                }

                const result = await sshManager.runCommand(cmd, 15000);

                return successResult(
                    result.stdout ||
                    result.stderr ||
                    `Service ${service} ${action} completed.`
                );
            } catch (error) {
                return errorResult(error);
            }
        }
    );
}
