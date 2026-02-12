import { Client, type ConnectConfig } from "ssh2";
import { readFileSync } from "fs";
import { resolve } from "path";

// ─── Types ──────────────────────────────────────────────────────────────────────

export interface SSHConfig {
  host: string;
  port: number;
  username: string;
  privateKeyPath: string;
  passphrase?: string;
}

export interface CommandResult {
  stdout: string;
  stderr: string;
  code: number;
}

// ─── Config Loader ──────────────────────────────────────────────────────────────

export function loadSSHConfig(): SSHConfig {
  const host = process.env.VPS_HOST;
  const port = parseInt(process.env.VPS_PORT || "22", 10);
  const username = process.env.VPS_USER;
  const privateKeyPath = process.env.VPS_KEY_PATH;

  if (!host || !username || !privateKeyPath) {
    throw new Error(
      "Missing required environment variables: VPS_HOST, VPS_USER, VPS_KEY_PATH"
    );
  }

  return {
    host,
    port,
    username,
    privateKeyPath: resolve(privateKeyPath),
    passphrase: process.env.VPS_KEY_PASSPHRASE,
  };
}

// ─── SSH Manager ────────────────────────────────────────────────────────────────

class SSHManager {
  private config: SSHConfig | null = null;
  private conn: Client | null = null;

  /**
   * Initialize the manager with config loaded from environment variables.
   * Must be called before any SSH operations.
   */
  init(): void {
    this.config = loadSSHConfig();
  }

  /**
   * Get an active SSH connection, reconnecting if needed.
   */
  async getConnection(): Promise<Client> {
    if (this.conn) {
      try {
        await this.exec(this.conn, "echo ok", 5000);
        return this.conn;
      } catch {
        this.conn.end();
        this.conn = null;
      }
    }

    if (!this.config) {
      throw new Error("SSHManager not initialized. Call init() first.");
    }

    this.conn = await this.connect(this.config);
    return this.conn;
  }

  /**
   * Run a shell command on the VPS.
   */
  async runCommand(
    command: string,
    timeoutMs: number = 30000
  ): Promise<CommandResult> {
    const conn = await this.getConnection();
    return this.exec(conn, command, timeoutMs);
  }

  /**
   * Read a file from the VPS via SFTP.
   */
  async readFile(remotePath: string): Promise<string> {
    const conn = await this.getConnection();
    return new Promise((resolve, reject) => {
      conn.sftp((err, sftp) => {
        if (err) return reject(err);

        let content = "";
        const stream = sftp.createReadStream(remotePath, { encoding: "utf8" });
        stream.on("data", (chunk: string) => (content += chunk));
        stream.on("end", () => resolve(content));
        stream.on("error", (e: Error) => reject(e));
      });
    });
  }

  /**
   * Write a file to the VPS via SFTP.
   */
  async writeFile(remotePath: string, content: string): Promise<void> {
    const conn = await this.getConnection();
    return new Promise((resolve, reject) => {
      conn.sftp((err, sftp) => {
        if (err) return reject(err);

        const stream = sftp.createWriteStream(remotePath, { encoding: "utf8" });
        stream.on("close", () => resolve());
        stream.on("error", (e: Error) => reject(e));
        stream.end(content);
      });
    });
  }

  /**
   * Gracefully close the SSH connection.
   */
  disconnect(): void {
    this.conn?.end();
    this.conn = null;
  }

  // ─── Private Helpers ────────────────────────────────────────────────────────

  private connect(config: SSHConfig): Promise<Client> {
    return new Promise((resolve, reject) => {
      const conn = new Client();

      const connectConfig: ConnectConfig = {
        host: config.host,
        port: config.port,
        username: config.username,
        privateKey: readFileSync(config.privateKeyPath),
        passphrase: config.passphrase,
        readyTimeout: 10000,
      };

      conn
        .on("ready", () => resolve(conn))
        .on("error", (err) => reject(err))
        .connect(connectConfig);
    });
  }

  private exec(
    conn: Client,
    command: string,
    timeoutMs: number = 30000
  ): Promise<CommandResult> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error(`Command timed out after ${timeoutMs}ms`));
      }, timeoutMs);

      conn.exec(command, (err, stream) => {
        if (err) {
          clearTimeout(timer);
          return reject(err);
        }

        let stdout = "";
        let stderr = "";

        stream
          .on("close", (code: number) => {
            clearTimeout(timer);
            resolve({ stdout, stderr, code: code ?? 0 });
          })
          .on("data", (data: Buffer) => {
            stdout += data.toString();
          })
          .stderr.on("data", (data: Buffer) => {
            stderr += data.toString();
          });
      });
    });
  }
}

/** Singleton SSH manager instance */
export const sshManager = new SSHManager();
