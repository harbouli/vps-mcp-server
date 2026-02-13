import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sshManager } from "../ssh.js";
import { successResult, errorResult } from "../helpers.js";

export function registerFirewall(server: McpServer) {
    server.registerTool(
        "firewall",
        {
            description: "Manage UFW firewall rules (status, allow, deny, delete)",
            inputSchema: {
                action: z
                    .enum(["status", "allow", "deny", "delete", "reset"])
                    .describe("Firewall action"),
                rule: z
                    .string()
                    .optional()
                    .describe(
                        "Rule specification (e.g., '80/tcp', '443', 'from 10.0.0.1')"
                    ),
            },
        },
        async ({ action, rule }) => {
            try {
                let cmd: string;

                switch (action) {
                    case "status":
                        cmd = "sudo ufw status verbose";
                        break;
                    case "allow":
                    case "deny":
                        if (!rule) throw new Error(`Rule is required for ${action}`);
                        cmd = `sudo ufw ${action} ${rule}`;
                        break;
                    case "delete":
                        if (!rule) throw new Error("Rule is required for delete");
                        cmd = `sudo ufw delete ${rule}`;
                        break;
                    case "reset":
                        cmd = "sudo ufw --force reset";
                        break;
                    default:
                        throw new Error(`Unknown action: ${action}`);
                }

                const result = await sshManager.runCommand(cmd, 10000);

                return successResult(
                    result.stdout ||
                    result.stderr ||
                    `Firewall ${action} completed.`
                );
            } catch (error) {
                return errorResult(error);
            }
        }
    );
}
