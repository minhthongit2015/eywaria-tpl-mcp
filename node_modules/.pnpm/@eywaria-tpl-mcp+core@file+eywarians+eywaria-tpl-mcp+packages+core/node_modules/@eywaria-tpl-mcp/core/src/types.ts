export interface ServerConfig {
  transport: 'stdio' | 'http';
  httpPort: number;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
}
