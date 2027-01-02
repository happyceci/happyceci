// Minimal runtime declarations for the Worker and its SQLite Durable Object.
declare module "cloudflare:workers" {
  export const env: unknown;
  export class DurableObject {
    constructor(state: unknown, bindings: unknown);
  }
}
