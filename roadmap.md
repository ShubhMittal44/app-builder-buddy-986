# Customer Ledger salesperson feature
- [x] Preserve Customer Ledger list filters, sorting, pagination and scroll across detail navigation.
- [x] Add inclusive From/To date filtering with consistent all-page customer figures and Admin-only summaries.
- [x] Add the selected customer's full name to PDF statements and a safe customer-specific filename.
- [x] Run 27 ledger tests; verify Back/refresh/page restoration, Staff visibility, anonymous 401 and real multipage PDF downloads with representative browser records.
- [ ] Live signed-in Customer Ledger verification remains blocked by the external Supabase connection; browser UI checks used mocked representative records.
- [x] Add independent Income & Expenses tables, validation, audit, permission rules and Admin-only filtered summary.
- [x] Add payment-date persistence, entry/category management, filters, pagination, exports and navigation.
- [x] Run 28 rule/regression tests; confirm unsigned API exposes no records and desktop/tablet/mobile direct access redirects to login.
- [ ] Signed-in cash entry/category/export and role checks: blocked by external unmanaged Supabase session access.
- [ ] Publish Income & Expenses: publishing was declined; the new tables and authorization rules are already applied.
- [x] Restrict the four ledger summary cards and summary response to Admin; preserve authorized records and exports.
- [x] Verify with 15 passing rule/calculation tests, an anonymous API rejection, direct-URL login redirect, and successful preview compilation.
- [ ] Signed-in summary API/UI checks for Admin, Manager and Staff: blocked by external unmanaged Supabase session access; read-query execution cannot impersonate authenticated API roles.
- [ ] Publish the targeted summary restriction: blocked because publishing was declined; database authorization update is already applied.
- [x] Add salesperson master and optional customer reference with existing ledger permissions.
- [x] Add management, assignments, counts, filtering, and filtered CSV export in Customer Ledger only.
- [x] Test rules and check public preview; report authenticated verification limitation.
- [ ] Signed-in assignment, management, and export checks: blocked by external unmanaged Supabase session access.- [x] Inventory change approval: requests table, Admin-only live writes, atomic approve/reject RPCs, Approvals/My Requests UI, transfer stock, import as per-item requests; 8 rule tests pass.
- [ ] Signed-in approval checks for Admin/Manager/Staff and database dry-run: dry-run declined; external Supabase blocks signed-in checks.

# Inventory enhancements
- [x] Add Admin-only coherent stand-wise PDF snapshot and printable report.
- [x] Add continuous individual review with stable queue, fresh pending checks and preserved list position.
- [x] Add non-destructive Admin master management and enforce hidden choices for new specifications.
- [x] Preserve URL-backed Inventory navigation, filters and scroll.
- [x] Run 63 rule tests, fix three independent review findings, and verify browser flows and unsigned access.
- [ ] Live signed-in inventory verification: user-managed Supabase does not provide a test session; representative browser records used instead.
- [ ] Publish inventory enhancements: publishing was declined; preview changes are saved and non-destructive Supabase configuration is already applied.

# Continuous approval popup fix
- [x] Keep one mounted popup and isolate successful decisions from background list refreshes.
- [x] Verify the same mounted popup across middle-start and sequential approve/reject, conflicts, skipped handled requests, completion, remarks, reopened sessions and preserved list filters/tab/sort/scroll using sample browser requests; 26 request/queue tests pass.
- [ ] Live signed-in verification: requires an Admin session on the user-managed service; isolated sample requests are used for browser checks.
