import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerRunCommand } from "./run-command.js";
import { registerReadFile } from "./read-file.js";
import { registerWriteFile } from "./write-file.js";
import { registerListDirectory } from "./list-directory.js";
import { registerManageService } from "./manage-service.js";
import { registerListServices } from "./list-services.js";
import { registerSystemStats } from "./system-stats.js";
import { registerDocker } from "./docker.js";
import { registerFirewall } from "./firewall.js";

/**
 * Register all VPS tools with the MCP server.
 */
export function registerAllTools(server: McpServer): void {
    registerRunCommand(server);
    registerReadFile(server);
    registerWriteFile(server);
    registerListDirectory(server);
    registerManageService(server);
    registerListServices(server);
    registerSystemStats(server);
    registerDocker(server);
    registerFirewall(server);
}
