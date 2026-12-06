/// <reference types="bun" />
import { expect, test } from 'bun:test';
import { customerStatementFilename } from './customerStatementFilename';

test('customer statement filename preserves ABC Enterprises name', () => {
  expect(customerStatementFilename('ABC Enterprises')).toBe('ABC_Enterprises_Ledger_Statement.pdf');
});

test('customer statement filename safely replaces special characters only in filename', () => {
  expect(customerStatementFilename('XYZ Traders / Glass & Co.')).toBe('XYZ_Traders_Glass_Co_Ledger_Statement.pdf');
});

test('empty and long customer names still produce safe bounded filenames', () => {
  expect(customerStatementFilename('///')).toBe('Customer_Ledger_Statement.pdf');
  expect(customerStatementFilename('A'.repeat(180)).length).toBeLessThanOrEqual(125);
});
