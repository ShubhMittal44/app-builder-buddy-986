import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowDown, ArrowLeft, ArrowUp, ArrowUpDown, Plus, Search, Users as UsersIcon, Wallet, TrendingUp, TrendingDown, Eye, Pencil, Trash2, Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { LoadingSpinner } from "@/components/LoadingStates";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { useCustomerLedger, Customer, CustomerTotals } from "@/hooks/useCustomerLedger";
import { exportCustomerList } from "@/utils/exportCustomerLedgerCSV";
import { useLedgerSalespersons } from "@/hooks/useLedgerSalespersons";
import { SalespersonSelect } from "@/components/ledger/SalespersonSelect";
import { ManageSalespersonsDialog } from "@/components/ledger/ManageSalespersonsDialog";
import { assignedCustomerCounts, filterLedgerCustomers, salespersonName } from "@/utils/ledgerSalespersons";
import { useLedgerSummary } from "@/hooks/useLedgerSummary";
import { computeDateRangeTotalsByCustomer, isValidLedgerDateRange } from "@/utils/ledgerDateFilters";
import { resolveLedgerPage } from "@/utils/ledgerPagination";

const fmt = (n: number) => "₹" + Math.abs(n).toLocaleString("en-IN");
const PAGE_SIZE = 20;
type BalanceFilter = "all" | "pending" | "settled" | "advance";
type SortKey = "name" | "salesperson" | "phone" | "city" | "totalSale" | "totalReceived" | "balance";
const sortKeys: SortKey[] = ["name", "salesperson", "phone", "city", "totalSale", "totalReceived", "balance"];
const balanceFilters: BalanceFilter[] = ["all", "pending", "settled", "advance"];
const emptyForm = { customer_name: "", phone: "", address: "", city: "", notes: "", assigned_salesperson_id: "unassigned" };
const emptyTotals: CustomerTotals = { totalSale: 0, totalReceived: 0, balance: 0 };
const formatAsOfDate = (date: string) => new Date(`${date}T00:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

const CustomerLedger = () => {
  const { isAdmin, can } = useAuth();
  const canAdd = can("customer_ledger", "add");
  const canEdit = can("customer_ledger", "edit");
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { customers, entries, loading, totalsByCustomer, createCustomer, updateCustomer, deleteCustomer } = useCustomerLedger();
  const salespeople = useLedgerSalespersons();

  const search = searchParams.get("search") ?? "";
  const salespersonFilter = searchParams.get("salesperson") ?? "all";
  const fromDate = searchParams.get("fromDate") ?? "";
  const toDate = searchParams.get("toDate") ?? "";
  const requestedBalance = searchParams.get("balance") as BalanceFilter;
  const balanceFilter = balanceFilters.includes(requestedBalance) ? requestedBalance : "all";
  const requestedSort = searchParams.get("sort") as SortKey;
  const sortKey = sortKeys.includes(requestedSort) ? requestedSort : "name";
  const sortDirection = searchParams.get("dir") === "desc" ? "desc" : "asc";
  const requestedPage = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const dateRange = { fromDate, toDate };
  const dateRangeValid = isValidLedgerDateRange(dateRange);

  const [manageOpen, setManageOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const counts = useMemo(() => assignedCustomerCounts(customers), [customers]);

  const listPath = `${location.pathname}${location.search}`;
  const scrollKey = `customer-ledger-scroll:${listPath}`;
  const initialScrollKey = useRef(scrollKey);
  const restoredScroll = useRef(false);

  const updateParams = (updates: Record<string, string | null>, resetPage = false) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || (key === "salesperson" && value === "all") || (key === "balance" && value === "all") || (key === "sort" && value === "name") || (key === "dir" && value === "asc")) next.delete(key);
      else next.set(key, value);
    });
    if (resetPage) next.delete("page");
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    if (!salespeople.loading && !["all", "unassigned"].includes(salespersonFilter)
      && !salespeople.salespersons.some(s => s.id === salespersonFilter)) {
      updateParams({ salesperson: null }, true);
    }
  }, [salespeople.loading, salespeople.salespersons, salespersonFilter]);

  useEffect(() => {
    let frame = 0;
    const saveScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        try { sessionStorage.setItem(scrollKey, String(window.scrollY)); } catch { /* Storage may be unavailable. */ }
      });
    };
    window.addEventListener("scroll", saveScroll, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", saveScroll); };
  }, [scrollKey]);

  const baseFiltered = useMemo(
    () => filterLedgerCustomers(customers, totalsByCustomer, search, "all", salespersonFilter),
    [customers, totalsByCustomer, search, salespersonFilter],
  );
  const dateReport = useMemo(
    () => computeDateRangeTotalsByCustomer(baseFiltered.map(c => c.id), entries, dateRange),
    [baseFiltered, entries, fromDate, toDate],
  );
  const activeCustomers = useMemo(
    () => dateRangeValid ? baseFiltered.filter(c => dateReport.activeCustomerIds.has(c.id)) : [],
    [baseFiltered, dateReport, dateRangeValid],
  );
  const filtered = useMemo(
    () => filterLedgerCustomers(activeCustomers, dateReport.totals, "", balanceFilter, "all"),
    [activeCustomers, dateReport, balanceFilter],
  );
  const summaryIds = useMemo(() => filtered.map(c => c.id), [filtered]);
  const { allowed: canViewSummary, summary: grandTotals } = useLedgerSummary(summaryIds, loading || !dateRangeValid, dateRange);

  const sorted = useMemo(() => {
    const direction = sortDirection === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const value = (customer: Customer) => {
        if (sortKey === "name") return customer.customer_name.toLowerCase();
        if (sortKey === "salesperson") return salespersonName(customer.assigned_salesperson_id, salespeople.salespersons).toLowerCase();
        if (sortKey === "phone") return customer.phone ?? "";
        if (sortKey === "city") return customer.city ?? "";
        return dateReport.totals[customer.id]?.[sortKey] ?? 0;
      };
      const aValue = value(a);
      const bValue = value(b);
      if (typeof aValue === "number" && typeof bValue === "number") return (aValue - bValue) * direction;
      return String(aValue).localeCompare(String(bValue)) * direction;
    });
  }, [filtered, sortKey, sortDirection, salespeople.salespersons, dateReport]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = resolveLedgerPage(requestedPage, sorted.length, PAGE_SIZE, loading || salespeople.loading || !dateRangeValid);
  const pageRows = sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  useEffect(() => {
    // Do not clamp a restored page while the customer records are still loading.
    if (loading || salespeople.loading || !dateRangeValid) return;
    if (requestedPage !== currentPage) updateParams({ page: currentPage === 1 ? null : String(currentPage) });
  }, [loading, salespeople.loading, dateRangeValid, requestedPage, currentPage]);

  useEffect(() => {
    if (loading || salespeople.loading || restoredScroll.current) return;
    restoredScroll.current = true;
    const timer = window.setTimeout(() => {
      try {
        const saved = Number(sessionStorage.getItem(initialScrollKey.current));
        if (saved > 0) window.scrollTo(0, saved);
      } catch { /* Storage may be unavailable. */ }
    }, 50);
    return () => window.clearTimeout(timer);
  }, [loading, salespeople.loading]);

  const openCustomer = (id: string) => {
    try { sessionStorage.setItem(scrollKey, String(window.scrollY)); } catch { /* Storage may be unavailable. */ }
    navigate(`/admin/customer-ledger/${id}`, { state: { from: listPath } });
  };
  const changeSort = (key: SortKey) => {
    updateParams({ sort: key, dir: sortKey === key && sortDirection === "asc" ? "desc" : "asc" });
  };
  const resetFilters = () => setSearchParams({}, { replace: true });

  if (!can("customer_ledger", "view")) return null;

  const openAdd = () => { setEditing(null); setForm(emptyForm); setDialogOpen(true); };
  const openEdit = (c: Customer) => {
    setEditing(c);
    setForm({ customer_name: c.customer_name, phone: c.phone ?? "", address: c.address ?? "", city: c.city ?? "", notes: c.notes ?? "", assigned_salesperson_id: c.assigned_salesperson_id ?? "unassigned" });
    setDialogOpen(true);
  };
  const save = async () => {
    if (!form.customer_name.trim()) return;
    setSaving(true);
    const payload = {
      customer_name: form.customer_name.trim(), phone: form.phone.trim() || null,
      address: form.address.trim() || null, city: form.city.trim() || null,
      notes: form.notes.trim() || null,
      assigned_salesperson_id: form.assigned_salesperson_id === "unassigned" ? null : form.assigned_salesperson_id,
    };
    const ok = editing ? await updateCustomer(editing.id, payload) : await createCustomer(payload);
    setSaving(false);
    if (ok) setDialogOpen(false);
  };
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteCustomer(deleteTarget.id);
    setDeleteTarget(null);
  };
  const BalancePill = ({ bal }: { bal: number }) => {
    if (bal > 0) return <Badge variant="destructive">{fmt(bal)} Pending</Badge>;
    if (bal < 0) return <Badge className="bg-accent text-accent-foreground hover:bg-accent">{fmt(bal)} Advance</Badge>;
    return <Badge variant="secondary">Settled</Badge>;
  };
  const SortableHead = ({ label, column, numeric = false }: { label: string; column: SortKey; numeric?: boolean }) => (
    <TableHead className={numeric ? "text-right" : ""}>
      <Button variant="ghost" size="sm" className={numeric ? "px-0" : "-ml-3 px-2"} onClick={() => changeSort(column)}>
        {label}{sortKey === column ? (sortDirection === "asc" ? <ArrowUp className="ml-1 h-3 w-3" /> : <ArrowDown className="ml-1 h-3 w-3" />) : <ArrowUpDown className="ml-1 h-3 w-3" />}
      </Button>
    </TableHead>
  );
  const filterName = salespersonFilter === "all" ? "All" : salespersonName(salespersonFilter, salespeople.salespersons);
  const hasFilters = Boolean(search || fromDate || toDate || salespersonFilter !== "all" || balanceFilter !== "all" || sortKey !== "name" || sortDirection !== "asc" || requestedPage !== 1);

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="border-b bg-card sticky top-0 z-40">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-lg md:text-2xl font-bold text-primary">Customer Ledger</h1>
          <Button variant="ghost" size="sm" asChild className="hidden md:inline-flex"><Link to="/"><ArrowLeft className="w-4 h-4 mr-2" />Home</Link></Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        {canViewSummary && <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Card><CardContent className="p-4 flex items-center gap-3"><div className="p-2 rounded-lg bg-primary/10"><UsersIcon className="w-5 h-5 text-primary" /></div><div><p className="text-xs text-muted-foreground">Total Customers</p><p className="text-xl font-bold">{grandTotals?.totalCustomers ?? "…"}</p></div></CardContent></Card>
          <Card><CardContent className="p-4 flex items-center gap-3"><div className="p-2 rounded-lg bg-primary/10"><TrendingUp className="w-5 h-5 text-primary" /></div><div><p className="text-xs text-muted-foreground">Total Sale</p><p className="text-xl font-bold">{grandTotals ? fmt(grandTotals.totalSale) : "…"}</p></div></CardContent></Card>
          <Card><CardContent className="p-4 flex items-center gap-3"><div className="p-2 rounded-lg bg-accent/10"><TrendingDown className="w-5 h-5 text-accent" /></div><div><p className="text-xs text-muted-foreground">Total Received</p><p className="text-xl font-bold">{grandTotals ? fmt(grandTotals.totalReceived) : "…"}</p></div></CardContent></Card>
          <Card><CardContent className="p-4 flex items-center gap-3"><div className="p-2 rounded-lg bg-destructive/10"><Wallet className="w-5 h-5 text-destructive" /></div><div><p className="text-xs text-muted-foreground">Outstanding</p><p className="text-xl font-bold">{grandTotals ? fmt(grandTotals.outstanding) : "…"}</p>{toDate && <p className="text-xs text-muted-foreground">As of {formatAsOfDate(toDate)}</p>}</div></CardContent></Card>
        </div>}

        <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input aria-label="Search customers" className="pl-9" placeholder="Search by name, phone, city..." value={search} onChange={e => updateParams({ search: e.target.value }, true)} /></div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setManageOpen(true)}><UsersIcon className="w-4 h-4 mr-2" />Manage Salespersons</Button>
            <Button variant="outline" disabled={loading || salespeople.loading || !dateRangeValid} onClick={() => exportCustomerList(filtered, dateReport.totals, salespeople.salespersons, filterName, dateRange)}><Download className="w-4 h-4 mr-2" />CSV</Button>
            {canAdd && <Button onClick={openAdd}><Plus className="w-4 h-4 mr-2" />Add Customer</Button>}
          </div>
        </div>

        <Card><CardContent className="p-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5"><Label>Filter by Salesperson</Label><SalespersonSelect filter value={salespersonFilter} onChange={value => updateParams({ salesperson: value }, true)} salespersons={salespeople.salespersons} /></div>
            <div className="space-y-1.5"><Label htmlFor="ledger-from-date">From Date</Label><Input id="ledger-from-date" type="date" value={fromDate} max={toDate || undefined} onChange={e => updateParams({ fromDate: e.target.value }, true)} /></div>
            <div className="space-y-1.5"><Label htmlFor="ledger-to-date">To Date</Label><Input id="ledger-to-date" type="date" value={toDate} min={fromDate || undefined} onChange={e => updateParams({ toDate: e.target.value }, true)} /></div>
            <div className="flex items-end gap-2">
              <Button variant="outline" className="flex-1" disabled={!fromDate && !toDate} onClick={() => updateParams({ fromDate: null, toDate: null }, true)}>All Dates</Button>
              {hasFilters && <Button variant="ghost" onClick={resetFilters}><X className="w-4 h-4 mr-1" />Reset Filters</Button>}
            </div>
          </div>
          {!dateRangeValid && <p className="text-sm text-destructive">From Date cannot be after To Date.</p>}
          {(fromDate || toDate) && <p className="text-xs text-muted-foreground">Sale and Received cover the selected period. Balance includes earlier ledger activity{toDate ? ` through ${formatAsOfDate(toDate)}` : " and remains current"}.</p>}
        </CardContent></Card>

        <Tabs value={balanceFilter} onValueChange={value => updateParams({ balance: value }, true)}>
          <TabsList className="flex-wrap h-auto"><TabsTrigger value="all">All</TabsTrigger><TabsTrigger value="pending">Pending</TabsTrigger><TabsTrigger value="settled">Settled</TabsTrigger><TabsTrigger value="advance">Advance/Extra</TabsTrigger></TabsList>
        </Tabs>

        <div className="flex gap-2 md:hidden">
          <Select value={sortKey} onValueChange={value => updateParams({ sort: value })}><SelectTrigger aria-label="Sort customers"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="name">Customer</SelectItem><SelectItem value="salesperson">Salesperson</SelectItem><SelectItem value="totalSale">Total Sale</SelectItem><SelectItem value="totalReceived">Received</SelectItem><SelectItem value="balance">Balance</SelectItem></SelectContent></Select>
          <Button variant="outline" size="icon" aria-label="Change sort direction" onClick={() => updateParams({ dir: sortDirection === "asc" ? "desc" : "asc" })}>{sortDirection === "asc" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}</Button>
        </div>

        {!dateRangeValid ? null : loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : filtered.length === 0 ? (
          <Card><CardContent className="py-16 text-center text-muted-foreground">No customers found for these filters.</CardContent></Card>
        ) : (
          <>
            <Card className="hidden md:block"><Table>
              <TableHeader><TableRow><SortableHead label="Customer" column="name" /><SortableHead label="Salesperson" column="salesperson" /><SortableHead label="Phone" column="phone" /><SortableHead label="City" column="city" /><SortableHead label="Total Sale" column="totalSale" numeric /><SortableHead label="Received" column="totalReceived" numeric /><SortableHead label={toDate ? "Balance (As of To Date)" : "Balance"} column="balance" /><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
              <TableBody>{pageRows.map(c => {
                const t = dateReport.totals[c.id] ?? emptyTotals;
                return <TableRow key={c.id} className="cursor-pointer" onClick={() => openCustomer(c.id)}>
                  <TableCell className="font-medium">{c.customer_name}</TableCell><TableCell>{salespersonName(c.assigned_salesperson_id, salespeople.salespersons)}</TableCell><TableCell>{c.phone ?? "—"}</TableCell><TableCell>{c.city ?? "—"}</TableCell><TableCell className="text-right">{fmt(t.totalSale)}</TableCell><TableCell className="text-right">{fmt(t.totalReceived)}</TableCell><TableCell><BalancePill bal={t.balance} /></TableCell>
                  <TableCell className="text-right" onClick={e => e.stopPropagation()}><div className="flex justify-end gap-1"><Button variant="ghost" size="icon" aria-label={`View ${c.customer_name} ledger`} onClick={() => openCustomer(c.id)}><Eye className="w-4 h-4" /></Button>{canEdit && <Button variant="ghost" size="icon" aria-label={`Edit ${c.customer_name}`} onClick={() => openEdit(c)}><Pencil className="w-4 h-4" /></Button>}{isAdmin && <Button variant="ghost" size="icon" aria-label={`Delete ${c.customer_name}`} onClick={() => setDeleteTarget(c)}><Trash2 className="w-4 h-4 text-destructive" /></Button>}</div></TableCell>
                </TableRow>;
              })}</TableBody>
            </Table></Card>

            <div className="space-y-3 md:hidden">{pageRows.map(c => {
              const t = dateReport.totals[c.id] ?? emptyTotals;
              return <Card key={c.id}><CardContent className="p-4 space-y-2"><div className="flex justify-between items-start gap-2"><div><p className="font-semibold">{c.customer_name}</p><p className="text-sm text-muted-foreground">{salespersonName(c.assigned_salesperson_id, salespeople.salespersons)}</p><p className="text-xs text-muted-foreground">{[c.phone, c.city].filter(Boolean).join(" · ") || "—"}</p></div><BalancePill bal={t.balance} /></div><div className="flex justify-between text-sm"><span className="text-muted-foreground">Sale {fmt(t.totalSale)}</span><span className="text-muted-foreground">Recd {fmt(t.totalReceived)}</span></div><div className="flex gap-2 pt-1"><Button size="sm" className="flex-1" onClick={() => openCustomer(c.id)}><Eye className="w-4 h-4 mr-1" />Ledger</Button>{canEdit && <Button size="sm" variant="outline" aria-label={`Edit ${c.customer_name}`} onClick={() => openEdit(c)}><Pencil className="w-4 h-4" /></Button>}{isAdmin && <Button size="sm" variant="outline" aria-label={`Delete ${c.customer_name}`} onClick={() => setDeleteTarget(c)}><Trash2 className="w-4 h-4 text-destructive" /></Button>}</div></CardContent></Card>;
            })}</div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted-foreground">
              <span>Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, sorted.length)} of {sorted.length} customers</span>
              <div className="flex items-center gap-2"><Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => updateParams({ page: currentPage - 1 === 1 ? null : String(currentPage - 1) })}>Previous</Button><span>Page {currentPage} of {pageCount}</span><Button variant="outline" size="sm" disabled={currentPage === pageCount} onClick={() => updateParams({ page: String(currentPage + 1) })}>Next</Button></div>
            </div>
          </>
        )}
      </main>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}><DialogContent><DialogHeader><DialogTitle>{editing ? "Edit Customer" : "Add Customer"}</DialogTitle></DialogHeader><div className="space-y-3">
        <div className="space-y-1.5"><Label>Customer Name *</Label><Input value={form.customer_name} onChange={e => setForm({ ...form, customer_name: e.target.value })} placeholder="Customer name" /></div>
        <div className="grid grid-cols-2 gap-3"><div className="space-y-1.5"><Label>Phone</Label><Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div><div className="space-y-1.5"><Label>City</Label><Input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} /></div></div>
        <div className="space-y-1.5"><Label>Address</Label><Input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} /></div>
        <div className="space-y-1.5"><Label>Notes</Label><Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} /></div>
        <div className="space-y-1.5"><Label>Assigned Salesperson</Label><SalespersonSelect value={form.assigned_salesperson_id} onChange={value => setForm({ ...form, assigned_salesperson_id: value })} salespersons={salespeople.salespersons} currentId={editing?.assigned_salesperson_id} disabled={salespeople.loading} /></div>
      </div><DialogFooter><Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={save} disabled={saving || !form.customer_name.trim()}>{saving ? "Saving..." : "Save"}</Button></DialogFooter></DialogContent></Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={open => !open && setDeleteTarget(null)}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete customer?</AlertDialogTitle><AlertDialogDescription>This permanently deletes <strong>{deleteTarget?.customer_name}</strong> and all their ledger entries (including order-linked ones). This cannot be undone.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
      <ManageSalespersonsDialog open={manageOpen} onOpenChange={setManageOpen} ledger={salespeople} counts={counts} canAdd={canAdd} canEdit={canEdit} />
      <MobileBottomNav />
    </div>
  );
};

export default CustomerLedger;
