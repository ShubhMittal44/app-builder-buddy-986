export function customerStatementFilename(customerName: string) {
  const safeName = customerName
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 100)
    .replace(/_+$/g, '');
  return `${safeName || 'Customer'}_Ledger_Statement.pdf`;
}
