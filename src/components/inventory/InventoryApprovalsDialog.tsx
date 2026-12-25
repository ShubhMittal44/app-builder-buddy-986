import { useEffect, useMemo, useState, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { remainingReview } from "@/utils/inventoryOptions";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Check, X, Eye, Loader2 } from "lucide-react";
import { requestRemarks } from "@/utils/inventoryRequests";
import type { InventoryChangeRequest, useInventoryRequests } from "@/hooks/useInventoryRequests";

export const REQUEST_ACTION_LABELS: Record<string, string> = {
  add_stock: "Add Stock", sale_stock: "Sale Stock", transfer_stock: "Transfer Stock",
  edit_stand_quantity: "Change Stand-wise Quantity", add_glass_type: "Add Glass Type", edit_glass_type: "Edit Glass Type",
  add_glass_variant: "Add Glass Variant", edit_glass_variant: "Edit Glass Variant", add_stock_item: "Add Size / Sheets",
  edit_stock_item: "Edit Size / Sheets", add_stand: "Add Stand", edit_stand: "Edit Stand", import_inventory: "Inventory Import",
};

const fmt = (v: any) => (v === null || v === undefined || v === "" ? "—" : typeof v === "boolean" ? (v ? "Yes" : "No") : String(v));
const when = (s: string | null) => (s ? new Date(s).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—");

function StatusBadge({ s }: { s: string }) {
  if (s === "approved") return <Badge className="bg-accent text-accent-foreground border-transparent">Approved</Badge>;
  if (s === "rejected") return <Badge variant="destructive">Rejected</Badge>;
  return <Badge className="bg-amber-500 text-white border-transparent">Pending</Badge>;
}

export function InventoryApprovalsDialog({ open, onOpenChange, reqs, onApplied }: {
  open: boolean; onOpenChange: (v: boolean) => void;
  reqs: ReturnType<typeof useInventoryRequests>; onApplied: () => void;
}) {
  const { isAdmin, user } = useAuth();
  const [names, setNames] = useState<Record<string, string>>({});
  const [detail, setDetail] = useState<InventoryChangeRequest | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [conflict, setConflict] = useState<string | null>(null);
  const [params, setParams] = useSearchParams();
  const locked = useRef(false); const listRef = useRef<HTMLDivElement>(null); const listScroll = useRef(0);
  const sequence = useRef<string[]>([]); const positions = useRef<string[]>([]);
  const reviewId = params.get('review');
  const tab = params.get('approvalTab') || 'pending'; const search = params.get('approvalSearch') || ''; const sort = params.get('approvalSort') || 'newest';
  const setParam = (key:string,value:string|null,replace=true) => setParams(prev => {const p=new URLSearchParams(prev);if(value)p.set(key,value);else p.delete(key);return p;},{replace,state:replace?window.history.state?.usr:{inventoryReview:true}});
  const closeReview = () => {if(locked.current)return;setParam('review',null);};
  useEffect(() => {
    if (!reviewId) {
      setDetail(null);setRejecting(false);setReason('');setConflict(null);
      sequence.current=[];positions.current=[];
      const frame=requestAnimationFrame(()=>{if(listRef.current)listRef.current.scrollTop=listScroll.current;});
      return()=>cancelAnimationFrame(frame);
    }
    // The decision handler owns the active request until the next one is selected.
    // A realtime refresh must not replace it with the just-processed record.
    if (locked.current || reviewId==='complete') return;
    const r=reqs.requests.find(r=>r.id===reviewId);
    if(r){
      if (r.status!=='pending' && sequence.current.includes(r.id)) {
        const next=remainingReview(sequence.current,r.id,reqs.requests);
        setDetail(next ? reqs.requests.find(x=>x.id===next)??null : null);
        setRejecting(false);setReason('');setConflict(null);
        setParam('review',next??'complete');
        return;
      }
      setDetail(r);
      if(sequence.current.length===0){
        const rows=filtered(tab==='all'?reqs.requests:reqs.requests.filter(r=>r.status==='pending'));
        positions.current=rows.filter(x=>x.status==='pending').map(x=>x.id);
        sequence.current=positions.current.slice(Math.max(0,positions.current.indexOf(r.id)));
      }
    }
  },[reviewId,reqs.requests]);
  const filtered = (rows:InventoryChangeRequest[]) => rows.filter(r=>`${r.request_number} ${r.summary} ${r.action_type} ${names[r.requested_by]??''}`.toLowerCase().includes(search.toLowerCase())).sort((a,b)=> (sort==='oldest'?a.created_at.localeCompare(b.created_at):b.created_at.localeCompare(a.created_at)) || a.id.localeCompare(b.id));

  useEffect(() => {
    if (!open) return;
    supabase.from("profiles").select("user_id, display_name, email").then(({ data }) => {
      const m: Record<string, string> = {};
      (data ?? []).forEach((p: any) => { m[p.user_id] = p.display_name || p.email; });
      setNames(m);
    });
  }, [open]);

  const pending = useMemo(() => reqs.requests.filter(r => r.status === "pending"), [reqs.requests]);
  const mine = useMemo(() => reqs.requests.filter(r => r.requested_by === user?.id), [reqs.requests, user]);

  const openDetail = (r: InventoryChangeRequest, rows:InventoryChangeRequest[]) => {
    listScroll.current=listRef.current?.scrollTop??0;
    positions.current=rows.filter(r=>r.status==='pending').map(r=>r.id);
    sequence.current=positions.current.slice(Math.max(0,positions.current.indexOf(r.id)));
    setDetail(r);setRejecting(false);setReason('');setConflict(null);setParam('review',r.id);
  };
  const advance = async (id:string) => {
    const fresh = await reqs.refetch();
    const next=remainingReview(sequence.current,id,fresh??[]);
    setRejecting(false);setReason('');setConflict(null);
    setParam('review',next??'complete');
    setDetail(next ? fresh.find(r=>r.id===next)??null : null);
  };
  const decide = async (decision: "approve" | "reject") => {
    if (!detail || !isAdmin || locked.current || detail.status!=='pending') return;
    locked.current=true;setBusy(true);setConflict(null);
    try {
      const err=await reqs.review(detail.id,decision,decision==='reject'?reason:undefined);
      if(err){setConflict(err);toast({title:decision==='approve'?'Cannot approve':'Cannot reject',description:err,variant:'destructive'});return;}
      setDetail({...detail,status:decision==='approve'?'approved':'rejected'});
      toast({title:decision==='approve'?'Inventory change approved and applied successfully.':'Inventory change request rejected.'});
      if(decision==='approve')onApplied();
      await advance(detail.id);
    } catch(e:any) {setConflict(e.message || 'Unable to refresh the review sequence.');}
    finally {locked.current=false;setBusy(false);}
  };

  const table = (rows: InventoryChangeRequest[], adminView: boolean) => (
    rows.length === 0 ? <p className="text-sm text-muted-foreground py-8 text-center">No requests.</p> :
    <div className="overflow-x-auto">
      <Table>
        <TableHeader><TableRow>
          <TableHead>#</TableHead><TableHead>Date &amp; Time</TableHead>
          {adminView && <TableHead>Requested By</TableHead>}
          <TableHead>Action</TableHead><TableHead>Change</TableHead><TableHead>Status</TableHead>
          {!adminView && <TableHead>Reviewed</TableHead>}
          <TableHead className="text-right">{adminView ? "Review" : "Details"}</TableHead>
        </TableRow></TableHeader>
        <TableBody>{rows.map(r => (
          <TableRow key={r.id}>
            <TableCell className="font-mono text-xs">{r.request_number}</TableCell>
            <TableCell className="text-xs whitespace-nowrap">{when(r.created_at)}</TableCell>
            {adminView && <TableCell className="text-xs">{names[r.requested_by] ?? "—"}<div className="text-muted-foreground capitalize">{r.requester_role}</div></TableCell>}
            <TableCell className="text-xs">{REQUEST_ACTION_LABELS[r.action_type] ?? r.action_type}</TableCell>
            <TableCell className="text-xs max-w-[280px]">{r.summary}</TableCell>
            <TableCell><StatusBadge s={r.status} /></TableCell>
            {!adminView && <TableCell className="text-xs">{r.reviewed_by ? `${names[r.reviewed_by] ?? "Admin"} · ${when(r.reviewed_at)}` : "—"}
              {r.rejection_reason && <div className="text-destructive">{r.rejection_reason}</div>}</TableCell>}
            <TableCell className="text-right">
              <Button size="sm" variant={adminView && r.status === "pending" ? "default" : "outline"} onClick={() => openDetail(r, rows)}>
                <Eye className="w-3.5 h-3.5 mr-1" />{adminView && r.status === "pending" ? "Review" : "View"}
              </Button>
            </TableCell>
          </TableRow>
        ))}</TableBody>
      </Table>
    </div>
  );

  return (
      <Dialog open={open} onOpenChange={v => {
        if (locked.current) return;
        if (!v && reviewId) closeReview(); else onOpenChange(v);
      }}>
        <DialogContent ref={listRef} className={`${reviewId ? 'max-w-2xl' : 'max-w-5xl'} max-h-[90vh] overflow-y-auto`}>
          <div hidden={!!reviewId} className="space-y-4">
          {!reviewId && <DialogHeader>
            <DialogTitle>Inventory Approvals{isAdmin ? ` (${pending.length} Pending)` : ""}</DialogTitle>
            <DialogDescription>
              {isAdmin ? "Review each Manager/Staff change one by one. Live stock changes only after approval." : "Your inventory change requests and their approval status."}
            </DialogDescription>
          </DialogHeader>}
          <Input aria-label="Search approval requests" placeholder="Search requests..." value={search} onChange={e=>setParam('approvalSearch',e.target.value)} />
          <select aria-label="Approval sort" value={sort} onChange={e=>setParam('approvalSort',e.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select>
          {isAdmin ? (
            <Tabs value={tab} onValueChange={v=>setParam('approvalTab',v)}>
              <TabsList><TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger><TabsTrigger value="all">All Requests</TabsTrigger></TabsList>
              <TabsContent value="pending">{table(filtered(pending), true)}</TabsContent>
              <TabsContent value="all">{table(filtered(reqs.requests), true)}</TabsContent>
            </Tabs>
          ) : table(filtered(mine), false)}
          </div>
          {reviewId==='complete' && <><DialogHeader><DialogTitle>Inventory Approval Review</DialogTitle><DialogDescription>All pending requests in this review sequence have been processed.</DialogDescription></DialogHeader><Button onClick={closeReview}>Back to Inventory Approvals</Button></>}
          {detail && reviewId && reviewId!=='complete' && <>
            <DialogHeader>
              <DialogTitle>{isAdmin && detail.status==='pending' ? "Inventory Approval Review — " : ""}Request #{detail.request_number} — {REQUEST_ACTION_LABELS[detail.action_type] ?? detail.action_type}</DialogTitle>
              <DialogDescription>{detail.summary}</DialogDescription>
            </DialogHeader>
            {positions.current.includes(detail.id) && <p className="text-sm text-muted-foreground">Request {positions.current.indexOf(detail.id)+1} of {positions.current.length}</p>}
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-muted-foreground">Requested by:</span> {names[detail.requested_by] ?? "—"} <span className="capitalize text-muted-foreground">({detail.requester_role})</span></div>
              <div><span className="text-muted-foreground">Submitted:</span> {when(detail.created_at)}</div>
              <div><span className="text-muted-foreground">Status:</span> <StatusBadge s={detail.status} /></div>
              {detail.reviewed_by && <div><span className="text-muted-foreground">Reviewed:</span> {names[detail.reviewed_by] ?? "Admin"} · {when(detail.reviewed_at)}</div>}
            </div>
            {detail.rejection_reason && <p className="text-sm text-destructive">Reason: {detail.rejection_reason}</p>}
            <Table>
              <TableHeader><TableRow><TableHead>Field</TableHead><TableHead>Current Value</TableHead><TableHead>Proposed Value</TableHead></TableRow></TableHeader>
              <TableBody>{(detail.changes ?? []).map((c, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium">{c.field}</TableCell>
                  <TableCell>{fmt(c.current)}</TableCell>
                  <TableCell className="font-semibold text-primary">{fmt(c.proposed)}</TableCell>
                </TableRow>
              ))}</TableBody>
            </Table>
            {["add_stock", "sale_stock", "transfer_stock"].includes(detail.action_type) && (
              <div className="text-sm rounded-md border p-2">
                <span className="text-muted-foreground font-medium">Remark:</span>{" "}
                <span className="whitespace-pre-wrap break-words">{requestRemarks(detail.operations) ?? "No remark provided"}</span>
              </div>
            )}
            <p className="text-xs text-muted-foreground">Current values are as of submission; approval rechecks the latest stock and blocks the change if it no longer fits.</p>
            {conflict && detail.status!=='pending' && <Button disabled={busy} onClick={()=>advance(detail.id).catch((e:any)=>setConflict(e.message))}>Load Next Pending Request</Button>}
            {conflict && <p className="text-sm text-destructive rounded-md border border-destructive/40 p-2">{conflict}</p>}
            {isAdmin && detail.status === "pending" && rejecting && (
              <div><Label>Rejection reason (optional)</Label><Textarea value={reason} onChange={e => setReason(e.target.value)} /></div>
            )}
            {isAdmin && detail.status === "pending" && (
              <DialogFooter className="gap-2">
                {!rejecting ? <>
                  <Button variant="outline" onClick={() => setRejecting(true)} disabled={busy}><X className="w-4 h-4 mr-1" />Reject</Button>
                  <Button className="bg-accent text-accent-foreground hover:bg-accent/90" onClick={() => decide("approve")} disabled={busy}>
                    {busy ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Check className="w-4 h-4 mr-1" />}Approve
                  </Button>
                </> : <>
                  <Button variant="outline" onClick={() => setRejecting(false)} disabled={busy}>Back</Button>
                  <Button variant="destructive" onClick={() => decide("reject")} disabled={busy}>Confirm Reject</Button>
                </>}
              </DialogFooter>
            )}
          </>}
        </DialogContent>
      </Dialog>
  );
}
