/// <reference types="bun" />
import { describe, expect, test } from 'bun:test';
import type { LedgerEntry } from '@/hooks/useCustomerLedger';
import { computeDateRangeTotals, computeDateRangeTotalsByCustomer, isValidLedgerDateRange } from './ledgerDateFilters';

const entry = (id: string, customerId: string, date: string, type: LedgerEntry['entry_type'], amount: number): LedgerEntry => ({
  id, customer_id: customerId, entry_date: date, entry_type: type, amount,
  payment_mode: null, notes: null, source: 'manual', order_id: null, created_by: null,
  created_at: `${date}T00:00:00Z`, updated_at: `${date}T00:00:00Z`,
});

describe('Customer Ledger date reporting', () => {
  test('November closing outstanding includes the ₹50,000 opening balance: 50000 + 30000 - 20000 = 60000', () => {
    const entries = [
      entry('opening', 'abc', '2026-10-31', 'Opening Balance', 50000),
      entry('sale', 'abc', '2026-11-01', 'Sale', 30000),
      entry('received', 'abc', '2026-11-30', 'Amount Received', 20000),
    ];
    expect(computeDateRangeTotals(entries, { fromDate: '2026-11-01', toDate: '2026-11-30' })).toEqual({
      totalSale: 30000, totalReceived: 20000, balance: 60000, hasActivity: true,
    });
  });

  test('From and To dates are inclusive for both sales and receipts', () => {
    const entries = [
      entry('before', 'abc', '2026-10-31', 'Sale', 999),
      entry('first', 'abc', '2026-11-01', 'Sale', 100),
      entry('last', 'abc', '2026-11-30', 'Amount Received', 40),
      entry('after', 'abc', '2026-12-01', 'Sale', 999),
    ];
    const result = computeDateRangeTotals(entries, { fromDate: '2026-11-01', toDate: '2026-11-30' });
    expect(result.totalSale).toBe(100);
    expect(result.totalReceived).toBe(40);
    expect(result.balance).toBe(1059);
  });

  test('To Date alone retains earlier opening balances and adjustments', () => {
    const entries = [
      entry('opening', 'abc', '2026-01-01', 'Opening Balance', 500),
      entry('credit', 'abc', '2026-02-01', 'Adjustment', -100),
      entry('future', 'abc', '2026-12-01', 'Sale', 1000),
    ];
    expect(computeDateRangeTotals(entries, { fromDate: '', toDate: '2026-11-30' }).balance).toBe(400);
  });

  test('From Date alone filters period activity but leaves balance current', () => {
    const entries = [
      entry('old', 'abc', '2026-10-01', 'Sale', 50),
      entry('new', 'abc', '2026-11-01', 'Sale', 30),
      entry('paid', 'abc', '2026-12-01', 'Amount Received', 20),
    ];
    expect(computeDateRangeTotals(entries, { fromDate: '2026-11-01', toDate: '' })).toEqual({
      totalSale: 30, totalReceived: 20, balance: 60, hasActivity: true,
    });
  });

  test('date filtering includes only customers with activity and All Dates restores every customer', () => {
    const entries = [entry('sale', 'abc', '2026-11-15', 'Sale', 100)];
    const range = { fromDate: '2026-11-01', toDate: '2026-11-30' };
    expect([...computeDateRangeTotalsByCustomer(['abc', 'xyz'], entries, range).activeCustomerIds]).toEqual(['abc']);
    expect([...computeDateRangeTotalsByCustomer(['abc', 'xyz'], entries, { fromDate: '', toDate: '' }).activeCustomerIds]).toEqual(['abc', 'xyz']);
  });

  test('rejects a From Date later than To Date', () => {
    expect(isValidLedgerDateRange({ fromDate: '2026-12-01', toDate: '2026-11-30' })).toBe(false);
    expect(isValidLedgerDateRange({ fromDate: '2026-11-01', toDate: '2026-11-30' })).toBe(true);
  });
});
