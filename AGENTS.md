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

## Ghost Paper (formerly EXAMGUARD) architecture
- `/` is the public welcome page; the sample workspace lives at `/preview/$section` (overview = `dashboard`) with explicit sample labels; live records are only under the managed `_authenticated` gate.
- Brand is Ghost Paper, but `officialPaperText` keeps its "EXAMGUARD official copy" header so fingerprints of copies downloaded before the rename still match.
- Menu items per role come from `visibleSections` in examguard.ts; it only hides navigation, so RLS and RPCs stay the access control.
- Theme: `.dark` class on <html>, set before paint by `themeInitScript` and saved in localStorage `gp-theme`.
- Store institution roles in `user_roles` and enforce institution isolation in RLS and RPCs; registration may create a new isolated admin workspace, never access another institution.
- Keep examination mutations in `workspace.functions.ts`, authenticated as the caller; database triggers enforce version invalidation and release approval thresholds.
- Paper generation matches subjects case-insensitively with surrounding spaces trimmed, and its form uses saved subject names for the target institution to prevent spelling mismatches.
- Use semantic indigo/violet design tokens (legacy names like `--mint` now hold the soft indigo tint) in `src/styles.css`; shared workspace presentation lives in `src/components/examguard`.
- Style sidebar scrollbars with standard CSS and theme tokens; keep native scrolling available while hiding the collapsed rail's thumb to avoid visual clutter.
- Keep desktop sidebar icons in fixed, centered grid columns with shrinkable label columns so the compact rail never clips icon tiles.
- Treat SHA-256 comparison as integrity only (signatures are the separate proof of issuer); never describe a bare hash as signed authorization or claim unfinished distribution and investigation tools are operational.
- Read paper summaries without content for workspace lists; fetch one paper's content only for an authenticated review to keep server memory bounded.

- Keep integrity AI calls in investigation.server.ts, invoked by authenticated investigation.functions.ts; bound evidence and one paper snapshot, and never run analysis on page load.
- Validate every AI supporting quote against the supplied source, preserve immutable case evidence and reports, and store human review separately; AI findings are not verdicts.
- Keep the fixed dummy question fixture in sample-questions.ts; app imports require an explicit authenticated action, skip duplicates and label the dummy subject. Owner-requested maintenance imports may use trusted database tools, preserving existing records and the subject needed for generation.
- Distinguish sessionless question maintenance imports in audit events and attribute them to the supplied owner; never impersonate an authenticated session or change RLS for imports.
- Centre distribution lives in centres.functions.ts calling SECURITY DEFINER RPCs; centre staff read paper content only via open_centre_paper, which enforces membership, matching approved version and release time.
- Official copies are signed with per-institution Ed25519 keys derived server-side from `PAPER_SIGNING_SECRET` (paper-signing.server.ts); the signature block is appended after the unchanged body so body fingerprints still match older unsigned copies.
