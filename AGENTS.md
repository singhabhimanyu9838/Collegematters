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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Linting

The `lint` script runs Oxlint with the rules in `oxlint.config.ts`.
Run it after changing code and fix each finding in the code: do not disable a
rule, add an ignore or add a cast. Fix type errors first.

Common findings:

- Unhandled promise: `await` it, return it or give it a `.catch()`. Use `void`
  only when a failure needs no handling.
- `as` cast: check the value instead.
- `sort()` or `reverse()`: use `toSorted()` or `toReversed()`.
- Impure render: read the clock, random values and refs in an effect or a
  handler.
- Component defined inside a component: move it to module level.
- File over 600 lines: move a component, hook or helper into its own file.

## Architecture

- Public page content comes from `website_settings` and `website_content` through `getSiteContent`; sections render from it and never hard-code editable text. Why: admins edit content without code changes.
- The public page is exactly five full-screen sections (`Hero`, `OurStory`, `Episodes`, `BecomeGuest`, `GuestSlide`), each a `<section data-slide="n">`; the footer line lives inside the last one. Why: the owner wants no other public sections, and the slide counter reads `data-slide`.
- `OurStory` builds its timeline from `founder_story`: one stage per blank-line-separated block, first line the title. Why: the admin edits stages as plain text.
- Admin sign-in lives at `/admin/login`; `/auth` only redirects there. Why: the owner fixed that address.
- One dark theme: `:root` and `.dark` share the same tokens in `src/styles.css`. Why: the brand has no light mode.
- `SitePage` is the single public page component, reused by `/`, `/guest` and the admin preview. Why: the preview must match what gets published.
- Guest applications are written only by the `submitGuestApplication` server function with the admin client; there is no anon insert policy. Why: server-side validation, duplicate check and bot trap can't be bypassed.
- Admin reads and writes go through the browser client under RLS with `has_role(..., 'admin')`; admin role is granted by a signup trigger from `admin_emails`. Why: the database, not the UI, enforces access.
- The YouTube player iframe is created in an effect, not JSX. Why: the lint rule requires a sandbox that breaks YouTube's player.
- Uploaded logos live in the private `site-assets` bucket and are served by `/api/public/site-assets/$`. Why: public buckets are blocked in this workspace.
