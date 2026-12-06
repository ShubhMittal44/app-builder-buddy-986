CREATE OR REPLACE FUNCTION public.admin_customer_ledger_summary(
  customer_ids uuid[],
  from_date date,
  to_date date
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  result jsonb;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;

  IF from_date IS NOT NULL AND to_date IS NOT NULL AND from_date > to_date THEN
    RAISE EXCEPTION 'From Date cannot be after To Date' USING ERRCODE = '22023';
  END IF;

  WITH matching_customers AS (
    SELECT c.id
    FROM public.customers c
    WHERE c.id = ANY(COALESCE(customer_ids, '{}'::uuid[]))
  ),
  period_entries AS (
    SELECT e.customer_id, e.entry_type, e.amount
    FROM public.customer_ledger_entries e
    JOIN matching_customers c ON c.id = e.customer_id
    WHERE (from_date IS NULL OR e.entry_date >= from_date)
      AND (to_date IS NULL OR e.entry_date <= to_date)
  ),
  balance_entries AS (
    SELECT e.customer_id, e.entry_type, e.amount
    FROM public.customer_ledger_entries e
    JOIN matching_customers c ON c.id = e.customer_id
    WHERE to_date IS NULL OR e.entry_date <= to_date
  )
  SELECT jsonb_build_object(
    'totalCustomers', CASE
      WHEN from_date IS NULL AND to_date IS NULL THEN (SELECT count(*) FROM matching_customers)
      ELSE (SELECT count(DISTINCT customer_id) FROM period_entries)
    END,
    'totalSale', COALESCE((SELECT sum(amount) FROM period_entries WHERE entry_type = 'Sale'), 0),
    'totalReceived', COALESCE((SELECT sum(amount) FROM period_entries WHERE entry_type = 'Amount Received'), 0),
    'outstanding', COALESCE((SELECT sum(CASE WHEN entry_type = 'Amount Received' THEN -amount ELSE amount END) FROM balance_entries), 0)
  ) INTO result;

  RETURN result;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_customer_ledger_summary(uuid[], date, date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_customer_ledger_summary(uuid[], date, date) TO authenticated;
COMMENT ON FUNCTION public.admin_customer_ledger_summary(uuid[], date, date) IS 'Admin-only exact date-aware ledger summary for the shared filtered customer set. Period sale/receipts are inclusive; outstanding is the authoritative signed balance through To Date. Invoker security preserves RLS and records are never modified.';