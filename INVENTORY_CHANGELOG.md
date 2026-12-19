# Inventory enhancements — 19 December 2026

## Stand-wise PDF
Admin-only Download Stand-wise PDF reads a fresh, Admin-validated, single SQL snapshot. It includes all stands, empty and inactive stands, numeric-aware stand sorting, identical-specification aggregation, company/type/specification sorting, stand totals, grand total, Kolkata generation time, repeated table headers, non-split rows and page numbers. Quantities come only from approved live stand quantities. The report changes no records.

## Continuous review
An explicit successful approval or rejection opens the next still-pending request below the current request in the same filtered, stable list order. There is no wrapping or bulk decision. Failed decisions stay visible; a synchronous action lock prevents duplicate clicks. Exact remarks and rejection reasons are preserved. Completion remains open. Request list search, sort, tab and approximate scroll remain when closing; inventory refresh no longer unmounts the review queue.

## Inventory masters
A separate inventory_master_options table tracks active/inactive lengths, breadths, units and exact size combinations. It is seeded from actual stock and existing form defaults. Inventory viewers may read options; only active Admins may add or change them. Management requires confirmation for visibility changes. New specifications respect hidden choices, including manually typed values and imports. Unchanged historical sizes remain valid for editing, movement, reporting and history. Registration of newly saved specifications does not reactivate hidden choices. No existing stock rows, dimensions, quantities or history were rewritten.

## Navigation
Inventory view, type, variant, filters, search, subsections and approval list state use URL parameters. Ancestor history and account-scoped session scroll restore browser Back and application return actions. Child searches clear without overwriting the parent entry. Clear Filters still intentionally resets filters. All-page inventory and request fetching avoids the previous row limits.

## Verification
63 existing and new rule tests passed, including combination-only hiding, shared unit hiding, preserved historical dimensions, reactivation, review order/no wrapping, exact remarks, report totals and multipage PDF output. Browser checks with representative mocked records verified real PDF download, continuous approve/reject, failed decision retention, another Admin's handled-request skip, Admin-only controls, persisted master visibility, manual inactive-size rejection, Back/refresh/breadcrumb restoration and unsigned login redirection.

Real signed-in checks could not run because the connected user-managed Supabase service does not provide a test session. Live read-only inspection found 43 stands, 141 stock items, 57 seeded master options, 8,073 stand-assigned sheets and no pending requests. No test stock or requests were created in the live service. Existing privileged-function and password-protection warnings were not changed.
