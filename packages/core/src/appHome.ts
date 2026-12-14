import { resolveAppHome, type AppHome } from '@eywaria-libs/app-platform/home';

/**
 * This server's folder in the Eywaria home, `~/.eywaria/<app-id>/` - the one
 * place an Eywaria app keeps files in the user profile. A stdio MCP server runs
 * on the person's machine, launched by their MCP client, and keeps nothing there
 * yet: its configuration is the environment, read by `loadConfig`. Anything it
 * comes to keep per person goes here - settings in `configFile`, anything
 * rebuildable under `cacheDir` - and never in a `~/.<server>` folder of its own.
 *
 * The id is this template's name, which scaffolding rewrites to the project
 * name, so every generated server gets its own folder. Resolved per call rather
 * than at import: nothing is created until `ensure` is called, and a test's
 * `EYWARIA_HOME` is read when it asks.
 */
export function appHome(): AppHome {
  return resolveAppHome('eywaria-tpl-mcp');
}
