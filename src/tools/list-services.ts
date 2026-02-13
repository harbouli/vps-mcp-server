import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sshManager } from "../ssh.js";
import { successResult, errorResult } from "../helpers.js";

export function registerListServices(server: McpServer) {
    server.registerTool(
        "list_services",
        {
            description: "List all systemd services or filter by state",
            inputSchema: {
                filter: z
                    .enum(["all", "running", "failed", "enabled"])
                    .optional()
                    .default("running")
                    .describe("Filter services by state"),
            },
        },
        async ({ filter }) => {
            try {
                let cmd: string;
                switch (filter) {
                    case "running":
                        cmd =
                            "systemctl list-units --type=service --state=running --no-pager";
                        break;
                    case "failed":
                        cmd =
                            "systemctl list-units --type=service --state=failed --no-pager";
                        break;
                    case "enabled":
                        cmd =
                            "systemctl list-unit-files --type=service --state=enabled --no-pager";
                        break;
                    default:
                        cmd = "systemctl list-units --type=service --no-pager";
                }

                const result = await sshManager.runCommand(cmd);
                return successResult(result.stdout);
            } catch (error) {
                return errorResult(error);
            }
        }
    );
}
