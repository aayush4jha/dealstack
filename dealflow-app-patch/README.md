# Dealstack cutover patch for `dealflow-app`

This directory holds the **exact changes** that must be made to the existing
Dholakia `dealflow-app` repository the day it is repointed at the Dealstack
Supabase project.

Until that day, the dealflow-app runs unchanged against its own Supabase
project. These patches are **not** applied automatically — they are the
reviewed change-set a human runs at cutover.

The design goals:

- **Backward compatible.** After the patch is applied, a user who belongs
  to only one org sees exactly the product they see today. The old
  `get_my_org_id()` RLS semantics are preserved.
- **Reversible.** Every change is additive or renames a function in place.
  There is a `rollback.sql` for the one RLS swap that is not idempotent.
- **No feature loss.** No module, no page, no permission is removed.

## Order of operations

1. Freeze writes against the current Dholakia Supabase project (read-only
   banner in the app, 30-minute window).
2. Export every table from the old project and import it into the new
   Dealstack project under `organization_id = '00000000-0000-0000-0000-000000000001'`
   (the migration script in `../scripts/migrate-dholakia-data.mjs`).
3. Insert the Dholakia org row + the current users as memberships of it.
4. Apply the SaaS migrations (`sql/001` … `sql/006`) to the new project.
5. Apply the code patches below to the dealflow-app and point its
   `NEXT_PUBLIC_SUPABASE_URL` and keys at the new Dealstack project.
6. Deploy the dealflow-app to `app.dealstack.in`. Lift the read-only banner.
7. Run `scripts/tenant-isolation-test.mjs` from the SAAS repo against the
   now-shared Supabase. Zero cross-tenant leaks allowed.

## Patches

Each file in this directory is one atomic change. The file name is the path
of the file to edit in the dealflow-app, with `/` replaced by `__`.

- `src__app__api__invite-user__route.ts.patch` — remove hardcoded ORG_ID.
- `src__lib__permissions.ts.patch` — replace `SUPER_ADMIN_EMAIL` constant.
- `src__app__layout.tsx.patch` — per-org title.
- `src__components__layout__Sidebar.tsx.patch` — per-org brand & org switcher.
- `src__lib__supabase__server.ts.patch` — set `request.jwt.claim.current_org`
  on the Supabase client per request from the `dealstack_current_org` cookie.
- `src__lib__context.tsx.patch` — load active membership & plan entitlement.

Each `.patch` file is a unified diff ready for `git apply` inside the
dealflow-app repo:

```bash
cd ~/Desktop/Dholakia/dealflow-app
for p in ~/Desktop/SAAS/dealflow-app-patch/*.patch; do
  git apply --check "$p" && git apply "$p" || { echo "patch failed: $p"; break; }
done
```

## SQL swaps

The RLS policies in the Dholakia schema check
`organization_id = public.get_my_org_id()`. On the Dealstack project they
need to check active membership instead. One idempotent migration file
handles this inside the SaaS project:

- `../sql/007_rls_swap.sql` — swap policies, keep names, single transaction.

A rollback script is in `../sql/rollback_007.sql`.
