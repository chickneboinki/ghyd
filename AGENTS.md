<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Import architecture
- Preserve imported TanStack pages and bundled assets while retaining target framework versions and generated Cloud clients; this avoids replacing the fixed source or carrying old backend bindings.
- Gate content under the shared client-only authenticated layout and keep relay handlers independently authenticated; browser sessions cannot authenticate SSR.
- Keep username identity records minimal and private, and enforce profile ownership in watch-progress policies; client-supplied profile IDs cannot grant access.

## Playback recovery
- Keep embed-error recovery in a browser-only, per-stream coordinator with bounded retries and cleanup; this prevents unrelated frames and persistent provider failures from causing reload loops.
- Apply player navigation sandbox CSP at the final relay response hook and dispose frame registrations and listeners on source changes; upstream policies are stripped and obsolete frames must not affect playback.
- Bind playback events to the active stream and contain iframe self-navigation as well as top-navigation; ads and stale frames must not advance episodes.
- Resolve anime's absolute episode through the AniList sequel chain and preserve audio/source within a title; season-local episode numbers cannot be reused against the first anime entry.
- Auto-skip only by verified timestamp seeking, never synthetic provider clicks; skip click handlers may activate ads on TV browsers.

## Live sports
- Reuse the shared player-fullscreen helper for sports controls so fullscreen targets the player and retains existing device compatibility.
- Keep sports schedules in an authenticated, cached server function and a shared query with a validated, credential-free browser fallback only on provider failure; this limits requests while recovering from hosting-specific connectivity failures.
- Load validated sports provider embeds directly in an unsandboxed iframe, outside the relay; the provider refuses sandboxed or relayed players, and the user accepted its ads.
- Retry only the sports provider's read-only configuration POST with a buffered binary body; other POSTs are not safe to replay.
- Fail over DNS resolvers only on lookup failures and reject private answers immediately; address validation must never be bypassed for playback.
