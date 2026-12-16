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

- **Public VITE_SUPABASE_* values have a fallback in `vite.config.ts` `define`.** `.env` is gitignored so publish builds lacked them and shipped a blank app. Never put service-role or other secrets there.
- **Database changes have one owner: the Lovable agent.** Never apply migrations manually in parallel with Lovable, because concurrent changes desync the migration history.
- Use the shared Brand component for app identity; store uploaded artwork through Lovable Assets and keep the derived favicon as a real file in public so browsers can load it directly.
- Keep role labels and navigation decisions in user-access; map existing database roles without renaming them, and treat UI gates as presentation only while database policies and authenticated RPCs enforce data access.
- Keep campaign creation and review controls in shared workspace components backed by existing authenticated RPCs; never credit deposits or mark withdrawals paid without a verified payment flow.
- Keep Instagram training artwork separate from interactive post controls and label it as an example, so practice is never confused with the real campaign.
