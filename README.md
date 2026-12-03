# Thabet Comfort Trip

Tourism and transportation management web application. The owner approved the supported web stack instead of the original FastAPI/Flutter stack on December 3, 2026.

## Stack
- React 19, TypeScript and TanStack Start.
- Tailwind semantic design tokens and shared UI controls.
- Lovable Cloud authentication and PostgreSQL with row-level security.
- Authenticated server functions for internal application operations.

## Local development
```sh
bun install
bun run dev
```
The supplied sandbox already runs the preview; do not launch a second server there.

## Tests
```sh
bunx vitest run --maxWorkers=2
```

## Account operation
1. Open the sign-in page. The designated owner can request their first activation invitation.
2. Follow the emailed invitation and set a password. Owner privileges are claimed only after the Auth server verifies the designated email and confirmation.
3. From the signed-in administrator workspace, add companies. New company accounts receive an invitation rather than a password chosen by an administrator.
4. Existing company login email is read-only; other company fields, payment permissions, credit limits and active status can be updated by the administrator.
5. Suspended companies lose workspace and direct record access even if they still have a session.
6. Google/Lovable sign-in is enabled, but sign-in alone does not assign operational permissions. Unassigned accounts cannot open company records.

## Delivery status
This is a foundation increment, **not the completed commercial platform**. Existing company management and legacy deferred-booking review use real authenticated records. Real trip creation and reservation creation are not yet implemented. Sample public screens remain explicitly demonstrative and are never used to seed accounts or financial records. Authenticated fleet/trip screens do not show sample vehicles or trips.

See [architecture](documentation/architecture.md) and [roadmap](roadmap.md) for the remaining phases, security boundaries and external prerequisites.

## Configuration and deployment
Lovable manages Cloud configuration and schema migration execution. Do not edit generated clients or commit secrets. Application schema changes must be applied through the platform migration tool with explicit grants and RLS. Publish through Lovable after testing; saving code does not publish it.

## External services
Live GPS/maps, push/SMS/WhatsApp, electronic payments, flight status and external bus displays are not connected in this increment. Provider fees and hardware compatibility must be confirmed before activating them. The first operational payments version is manually verified; customer-entered payment details must never count as collected money.
