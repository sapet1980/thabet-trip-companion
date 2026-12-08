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

## Transport application
- Keep the public workspace demonstrative and separate from authenticated account data so sample bookings cannot become financial records.
- Load actual company data through authenticated server functions and RLS; company permissions must never depend on browser state.
- Separate booking status from payment status and serialize final seat approvals in the database to prevent double bookings.
- Store roles in user_roles, and grant the owner role only after verifying the designated email through the Auth server.
- Keep transport feature logic under src/features/transport and share the semantic styling in src/styles.css to keep Arabic screens consistent.
- Implement the approved web platform with TanStack Start and Lovable Cloud, not an embedded Python or Flutter project, because preview and hosting require this stack.
- Keep the public entry as account sign-in; existing sample workspaces must remain explicitly demonstrative and never populate authenticated records.
- Use email invitations for new company accounts and keep login email immutable in ordinary company edits, because identity changes require a separate verified workflow.
- Enforce suspended-company read denial in RLS and workspace functions, because disabling login alone does not revoke existing sessions.
- Keep fleet mutations in authenticated transport server functions with admin-only RLS, because vehicle configuration is administrative data.
- Persist vehicle seating as capacity, aisle layout and unavailable seat numbers; derive 2D rows from that configuration, because a vehicle preview must never create trip reservations.
- Create trip bookings and payments only through the book_trip_seats and record_booking_payment database functions, because they share the seat advisory lock and cap payments at the booking total.
- Build every invitation and password-setup link with ownerActivationOrigin, which falls back to the published address, because editor preview hosts vary and a rejected address blocks account activation.
