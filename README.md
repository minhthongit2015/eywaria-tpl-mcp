# MCP Server Template

TypeScript MCP (Model Context Protocol) server template for exposing tools, resources, and prompts to AI assistants.

Scaffolded as a five-package Eywarian workspace:

| Package | Owns |
| --- | --- |
| `server` | The transport adapter: stdio/HTTP wiring, the process entry point, the shipped binary |
| `core` | Tools, resources, prompts, config, the app home, logging, and `mcpCoreAPI` |
| `eywarian` | `defineEywarian`, the materialized API the Eywaria server reaches, and this app’s handle on the ecosystem (agents, brains, tools, peers) |
| `client` | Eywaria transport, connection lifecycle, and definition registration |
| `test` | Every test in the workspace; no production package ships its own |

The root owns scripts and tooling; the Pandora parent owns workspace discovery and the lockfile.
It has no source code or build step of its own.

### One core API instance

`mcpCoreAPI` reads the environment once, at construction, and holds the result. The transport
adapter boots from `mcpCoreAPI.getConfig()` rather than calling `loadConfig()` a second time — a
server that re-read the environment per call could answer two requests describing two different
transports. The Eywaria definition exposes that same instance under its `core` branch.

`TOOL_NAMES` in `packages/core/src/tools/index.ts` is declared beside `registerTools` because the
MCP SDK does not expose its registry: a status read that reported a different set from the one
actually registered would be worse than none. Add a tool to both in the same edit.

### Registration happens after the transport is up

`packages/server/src/index.ts` connects the MCP transport first, then registers the definition
through `packages/client`. The registration failure is logged, not fatal: a server that cannot
reach Eywaria must still answer its own MCP clients.

## Tech Stack

| Component | Choice | Version |
| --- | --- | --- |
| SDK | @modelcontextprotocol/sdk | 1.29.0 |
| Language | TypeScript | 6.0.3 |
| Runtime | Node.js | 22+ |
| Validation | Zod | 4.4.3 |
| Build | tsup | 8.5.1 |
| Dev runner | tsx | 4.22.3 |
| Testing | Vitest | 4.1.7 |

## Getting Started

```bash
pnpm install
pnpm dev           # Run @eywaria-tpl-mcp/server under eywarian-node-dev (stdio; its notices go to stderr)
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm build
pnpm start         # Run the built binary (stdio)
pnpm start:http    # Run with HTTP/SSE transport on :4320
```

A host that deploys the server runs `pnpm --filter @eywaria-tpl-mcp/server serve` (the `apps` entry of
`eywaria.registration.json`): the same HTTP/SSE transport on the port the host gives in `PORT`.

Every root script filters to `@eywaria-tpl-mcp/*`. A bare `pnpm -r` from a generated project
would fan out across the whole Pandora container, which is why none of them use one.

Linting and formatting are owned once at the root — `eslint .` and `prettier` run over the whole
workspace from `eslint.config.mjs` / `.prettierrc`, so no package carries its own copy of either
config or its devDependencies. Only `build`, `typecheck`, and `test` fan out per package.

## Host Configuration

### VS Code (Copilot)

Add to `.vscode/mcp.json`:

```json
{
  "servers": {
    "my-server": {
      "type": "stdio",
      "command": "node",
      "args": ["path/to/packages/server/dist/index.js"]
    }
  }
}
```

### Claude Desktop

Add to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "my-server": {
      "command": "node",
      "args": ["path/to/packages/server/dist/index.js"]
    }
  }
}
```

## Folder Structure

```
tsconfig.base.json           # Shared compiler options extended by every package
eslint.config.mjs            # The one flat ESLint config; `pnpm lint` runs `eslint .` here
packages/
├── core/                    # Business logic — no transport concerns
│   └── src/
│       ├── index.ts          # Public barrel
│       ├── McpCoreAPI.ts     # The capability contract
│       ├── McpCoreService.ts # The implementation + the exported instance
│       ├── tools/            # One file per tool, plus TOOL_NAMES
│       ├── resources/        # One file per resource
│       ├── prompts/          # One file per prompt template
│       ├── notes/            # PersonalNotesService: per-person data, owner asked on every call
│       ├── appHome.ts        # This server's folder in ~/.eywaria
│       ├── config.ts         # Env-driven server configuration
│       ├── logger.ts         # Leveled stderr logger
│       └── types.ts
├── server/                  # Runtime adapter — the shipped binary
│   └── src/
│       ├── index.ts          # Entry point: transport setup, then Eywaria registration
│       └── server.ts         # McpServer instance + registration from `core`
├── eywarian/src/{McpEywarianAPI.ts,mcpEywarian.ts,notes/}  # notes/: the caller's principal id and the store shelf
├── client/src/bootstrapEywariaClient.ts
└── test/src/{core,eywarian,client}/
```

## Adding a New Tool

1. Create `packages/core/src/tools/my-tool.ts`
2. Define the tool with `server.tool(name, description, schema, handler)`
3. Register it in `registerTools` **and** add its name to `TOOL_NAMES`, both in
   `packages/core/src/tools/index.ts` — the status read is only honest if the two agree
4. Add its test to `packages/test/src/core/tools/`

## Configuration Notes

- **Only `packages/server` emits.** Every other package's `main`/`types` point at `./src/index.ts`,
  and the server's `tsup` config lists them in `noExternal` so they are bundled at build time —
  Node's runtime ESM loader cannot execute raw `.ts` through a workspace symlink.
  `@eywaria-libs/*` export their source under the `development` condition, so the typecheck
  (`customConditions`), `pnpm dev` (`--conditions`) and the bundle (`esbuildOptions`) each resolve
  that condition.
- **Lint and format are root-owned.** One `eslint.config.mjs` and one `.prettierrc` at the root,
  with the toolchain declared once in the root `package.json`. A per-package copy of either is a
  second place to keep in sync.
- **`.env.example` lives in `packages/server`** since that package is the only one that reads
  transport/env configuration at process startup (via `packages/core`'s `loadConfig()`).

## Where the server keeps its files

Over stdio the server runs on the person's machine, launched by their MCP client. It keeps nothing
in the user profile yet. When it does — a person's own settings, a cache, history — the files go in
its folder of the Eywaria home, never in a `~/.<server>` folder of its own:

```ts
import { appHome } from '@eywaria-tpl-mcp/core';

const home = appHome(); // ~/.eywaria/eywaria-tpl-mcp
home.configFile; // ~/.eywaria/eywaria-tpl-mcp/config.json — the person's settings
home.ensure('cache'); // creates ~/.eywaria/eywaria-tpl-mcp/cache — safe to delete
```

The app id is the project name, which scaffolding writes in. `@eywaria-libs/app-platform`
resolves the folder, and `EYWARIA_HOME` (an absolute path) moves the whole home — every test that
touches it sets that to a temporary directory. The standard is `technical-docs/app-platform.md` in
the Pandora container.

## Registering with Eywaria

An Eywaria server admits only programs someone registered, and this one is a **standalone**
eywarian: it runs on its own and signs in as itself, with an API key of its own. Its eywarian id is
the id its definition declares (`eywarian:<id>`), chosen once and never reused.

It is declared in `eywaria.registration.json` at this project's root — set `eywarianId` to its
definition's id when you rename it. A key is never copied by hand:

- **Locally**, the development Eywaria server applies every manifest of the container on start;
  after a database reset, a main-store switch, or a new manifest, run
  `devhub run @eywaria/registry-cli eywaria-registry -- apply`. Its key is written to
  `~/.eywaria/<id>/keys/<server>.json` (one per server and main store), where
  `signInEywarianWithApiKey` (`@eywaria/eywaria-client/node`) finds it for the server it dials.
- **Anywhere else**, run `eywaria-registry apply --endpoint <wss url> --keys-out <dir>` signed in with
  your own key, and give the process the key written to `<dir>/<id>.json` as `EYWARIA_API_KEY` with
  `EYWARIA_TENANT_ID` and `EYWARIA_SECURITY_DOMAIN_ID` — or register it on the console's Eywarians
  page.

Unregistered, it is refused at sign-in with `EYWARIAN_NOT_REGISTERED`; it never signs in as a
person or with the server's shared development key.

## Users, permissions and data from Eywaria

Once it connects, Eywaria is its user system too; it writes none of it. Declare who may do what in an
access manifest on its definition (`defineAccessManifest`, `access:`) — protected operations are
refused by the server before they reach it — read who called with `currentCaller()` and
`caller.can(...)` instead of keeping a user table, and ask its one store for tables,
`(await eywaria.store()).table(name, spec)`, a person's own data in their store,
`eywaria.store({ for: currentCaller() })`, kept in this eywarian's custody. Its users are managed on the Eywaria console at
`/eywarians/eywarian:<id>/users`; build an access page of its own only when that is not enough. The
guide, with worked examples: `eywaria/technical-docs/best-practices/eywarian-authoring.md` in the
Pandora container.

The worked example of that is `notes/`: `PersonalNotesService` (`@eywaria-tpl-mcp/core`) keeps each person's notes by the
principal id of whoever is calling, over a shelf `StoreNoteShelfImpl` supplies from this app's own store
(`@eywaria-tpl-mcp/eywarian`, with `callerPrincipalId` reading `currentCaller()`) - no `users` table, no email key, no
credential. Its tests write as one caller and read as another. Delete it, or grow it into what the app keeps
for people; whatever per-person data you add is keyed the same way.
