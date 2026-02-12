#!/usr/bin/env node

import "dotenv/config";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { sshManager } from "./ssh.js";
import { registerAllTools } from "./tools/index.js";

// ─── Server Setup ──────────────────────────────────────────────────────────────
const server = new McpServer({
  name: "vps-controller",
  version: "1.0.0",
});

registerAllTools(server);

// ─── Start Server ──────────────────────────────────────────────────────────────
async function main() {
  try {
    sshManager.init();
  } catch (err: any) {
    console.error(`Configuration error: ${err.message}`);
    process.exit(1);
  }

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("VPS MCP Server running on stdio");

  // Graceful shutdown
  const shutdown = () => {
    sshManager.disconnect();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
