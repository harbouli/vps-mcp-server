# VPS MCP Server

An MCP (Model Context Protocol) server that lets you control your VPS directly from Claude via SSH.

## Features

| Tool | Description |
|------|-------------|
| `run_command` | Execute any shell command on the VPS |
| `read_file` | Read file contents via SFTP |
| `write_file` | Create/overwrite files via SFTP |
| `list_directory` | Browse directories with details |
| `manage_service` | Start/stop/restart systemd services & view logs |
| `list_services` | List services by state (running, failed, enabled) |
| `system_stats` | Monitor CPU, RAM, disk, network, processes |
| `docker` | Manage Docker containers, images, logs, stats |
| `firewall` | Manage UFW firewall rules |

## Setup

### 1. Install dependencies

```bash
cd vps-mcp-server
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your VPS details:

```env
VPS_HOST=203.0.113.10
VPS_PORT=22
VPS_USER=root
VPS_KEY_PATH=~/.ssh/id_rsa
```

### 3. Build

```bash
npm run build
```

### 4. Add to Claude Desktop

Edit your Claude Desktop config file:

**macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`  
**Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "vps": {
      "command": "node",
      "args": ["/absolute/path/to/vps-mcp-server/dist/index.js"],
      "env": {
        "VPS_HOST": "your-server-ip",
        "VPS_PORT": "22",
        "VPS_USER": "root",
        "VPS_KEY_PATH": "/absolute/path/to/.ssh/id_rsa"
      }
    }
  }
}
```

> **Note:** You can provide env vars either in the config above or via the `.env` file. The config approach avoids needing the `.env` file.

### 5. Restart Claude Desktop

Close and reopen Claude Desktop. You should see the VPS tools available.

## Usage Examples

Once connected, you can ask Claude things like:

- *"Check the disk space on my server"*
- *"Restart the nginx service"*
- *"Show me the last 100 lines of the nginx error log"*
- *"List all running Docker containers"*
- *"What's using the most CPU on my server?"*
- *"Open port 8080 on the firewall"*
- *"Read the /etc/nginx/nginx.conf file"*
- *"Deploy this config file to /etc/myapp/config.yml"*

## Security Notes

- The server connects via SSH key authentication only — no passwords stored.
- Commands run with the privileges of the SSH user. Use a non-root user with sudo for better security.
- The SSH connection is reused across tool calls and automatically reconnects if dropped.
- Consider restricting which commands can be run by modifying the `run_command` tool if exposing to untrusted inputs.

## Development

```bash
# Run in development mode (no build step)
npm run dev

# Build for production
npm run build
npm start
```
