import type { CustomerTotals, LedgerEntry } from '@/hooks/useCustomerLedger';
import { signedAmount } from '@/hooks/useCustomerLedger';

export interface LedgerDateRange {
  fromDate: string;
  toDate: string;
}

export function isValidLedgerDateRange({ fromDate, toDate }: LedgerDateRange) {
  return !fromDate || !toDate || fromDate <= toDate;
}

export function isEntryInPeriod(entry: Pick<LedgerEntry, 'entry_date'>, range: LedgerDateRange) {
  return (!range.fromDate || entry.entry_date >= range.fromDate)
    && (!range.toDate || entry.entry_date <= range.toDate);
}

/**
 * Sale/receipt totals cover the selected inclusive period. Balance remains the
 * authoritative ledger balance through To Date, including opening balances and
 * every earlier adjustment. With only From Date, balance remains current.
 */
export function computeDateRangeTotals(entries: LedgerEntry[], range: LedgerDateRange): CustomerTotals & { hasActivity: boolean } {
  let totalSale = 0;
  let totalReceived = 0;
  let balance = 0;
  let hasActivity = false;

  for (const entry of entries) {
    const inPeriod = isEntryInPeriod(entry, range);
    if (inPeriod) {
      hasActivity = true;
      if (entry.entry_type === 'Sale') totalSale += Number(entry.amount);
      if (entry.entry_type === 'Amount Received') totalReceived += Number(entry.amount);
    }
    if (!range.toDate || entry.entry_date <= range.toDate) balance += signedAmount(entry);
  }

  return { totalSale, totalReceived, balance, hasActivity };
}

export function computeDateRangeTotalsByCustomer(
  customerIds: string[],
  entries: LedgerEntry[],
  range: LedgerDateRange,
) {
  const entriesByCustomer = new Map<string, LedgerEntry[]>();
  for (const entry of entries) {
    const customerEntries = entriesByCustomer.get(entry.customer_id) ?? [];
    customerEntries.push(entry);
    entriesByCustomer.set(entry.customer_id, customerEntries);
  }

  const hasDateFilter = Boolean(range.fromDate || range.toDate);
  const totals: Record<string, CustomerTotals> = {};
  const activeCustomerIds = new Set<string>();

  for (const customerId of customerIds) {
    const result = computeDateRangeTotals(entriesByCustomer.get(customerId) ?? [], range);
    totals[customerId] = {
      totalSale: result.totalSale,
      totalReceived: result.totalReceived,
      balance: result.balance,
    };
    if (!hasDateFilter || result.hasActivity) activeCustomerIds.add(customerId);
  }

  return { totals, activeCustomerIds };
}
