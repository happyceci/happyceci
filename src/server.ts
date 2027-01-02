import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import { DurableObject, env } from "cloudflare:workers";
import { Registry, type Sql } from "./server/playerRegistry";
import { handleOwnerApi, type PlayerBindings } from "./server/ownerApi";

export class PlayerRegistry extends DurableObject {
  private registry: Registry;
  constructor(state: {storage:{sql:Sql}}, bindings: unknown) {
    super(state, bindings);
    this.registry = new Registry(state.storage.sql);
  }
  fetch(request: Request) { return this.registry.fetch(request); }
}

export default createServerEntry({
  async fetch(request, opts) {
    const response = await handleOwnerApi(request, env as PlayerBindings);
    return response ?? handler.fetch(request, opts);
  },
});
