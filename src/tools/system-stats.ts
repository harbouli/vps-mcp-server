import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { sshManager } from "../ssh.js";
import { successResult, errorResult } from "../helpers.js";

export function registerSystemStats(server: McpServer) {
    server.registerTool(
        "system_stats",
        {
            description:
                "Get system resource usage (CPU, RAM, disk, network, uptime)",
            inputSchema: {
                include: z
                    .array(
                        z.enum([
                            "cpu",
                            "memory",
                            "disk",
                            "network",
                            "uptime",
                            "processes",
                            "all",
                        ])
                    )
                    .optional()
                    .default(["all"])
                    .describe("Which stats to include"),
            },
        },
        async ({ include }) => {
            try {
                const all = include.includes("all");
                const parts: string[] = [];

                if (all || include.includes("uptime")) {
                    parts.push('echo "=== UPTIME ===" && uptime');
                }
                if (all || include.includes("cpu")) {
                    parts.push(
                        'echo "=== CPU ===" && top -bn1 | head -5 && echo "" && echo "CPU Cores:" && nproc'
                    );
                }
                if (all || include.includes("memory")) {
                    parts.push('echo "=== MEMORY ===" && free -h');
                }
                if (all || include.includes("disk")) {
                    parts.push('echo "=== DISK ===" && df -h --total');
                }
                if (all || include.includes("network")) {
                    parts.push(
                        'echo "=== NETWORK ===" && ip -brief addr show && echo "" && ss -tulnp 2>/dev/null | head -20'
                    );
                }
                if (all || include.includes("processes")) {
                    parts.push(
                        'echo "=== TOP PROCESSES (by CPU) ===" && ps aux --sort=-%cpu | head -11'
                    );
                }

                const cmd = parts.join(" && ");
                const result = await sshManager.runCommand(cmd, 15000);

                return successResult(result.stdout || result.stderr);
            } catch (error) {
                return errorResult(error);
            }
        }
    );
}
