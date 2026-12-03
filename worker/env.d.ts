// The few Workers runtime types the worker uses, so it needs no extra package.
interface Fetcher {
  fetch(request: Request): Promise<Response>
}

interface SendEmail {
  send(message: unknown): Promise<void>
}

interface RateLimit {
  limit(options: { key: string }): Promise<{ success: boolean }>
}

declare module 'cloudflare:email' {
  export class EmailMessage {
    constructor(from: string, to: string, raw: string)
  }
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement
  run(): Promise<unknown>
}

interface D1Database {
  prepare(query: string): D1PreparedStatement
}
