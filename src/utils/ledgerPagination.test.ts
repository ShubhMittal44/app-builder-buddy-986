/// <reference types="bun" />
import { expect, test } from 'bun:test';
import { resolveLedgerPage } from './ledgerPagination';

test('restored page 2 is not reset while customer records are loading', () => {
  expect(resolveLedgerPage(2, 0, 20, true)).toBe(2);
});

test('page 2 remains selected when 25 customers produce two pages', () => {
  expect(resolveLedgerPage(2, 25, 20, false)).toBe(2);
});

test('a page invalidated by changed filters clamps to the last available page', () => {
  expect(resolveLedgerPage(4, 21, 20, false)).toBe(2);
  expect(resolveLedgerPage(4, 0, 20, false)).toBe(1);
});
