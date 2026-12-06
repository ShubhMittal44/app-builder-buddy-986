export function resolveLedgerPage(requestedPage: number, totalRecords: number, pageSize: number, recordsLoading: boolean) {
  if (recordsLoading) return requestedPage;
  const pageCount = Math.max(1, Math.ceil(totalRecords / pageSize));
  return Math.min(Math.max(1, requestedPage), pageCount);
}
