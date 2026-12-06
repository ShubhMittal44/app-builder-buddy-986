import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Customer, LedgerEntry } from '@/hooks/useCustomerLedger';
import { signedAmount } from '@/hooks/useCustomerLedger';
import { customerStatementFilename } from '@/utils/customerStatementFilename';

const fmt = (n: number) => `Rs. ${Math.abs(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const balanceLabel = (balance: number) => balance === 0
  ? 'Settled'
  : `${fmt(balance)} ${balance > 0 ? 'Pending' : 'Advance'}`;

export function downloadCustomerStatement(
  customer: Customer,
  entries: LedgerEntry[],
  orderNumbers: Record<string, number>,
  range?: { from?: string; to?: string },
) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const customerLines = doc.splitTextToSize(`Customer: ${customer.customer_name}`, contentWidth);
  const hasRange = Boolean(range?.from || range?.to);
  const headerHeight = 38 + customerLines.length * 6 + (hasRange ? 6 : 0);

  const drawHeader = () => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(30, 64, 175);
    doc.text('Rama Glass House', margin, 16);
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text('Customer Ledger Statement', margin, 24);
    doc.setFontSize(11);
    doc.text(customerLines, margin, 32);
    let y = 32 + customerLines.length * 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    if (hasRange) {
      doc.text(`Statement period: ${range?.from || 'Beginning'} to ${range?.to || 'Today'}`, margin, y);
      y += 6;
    }
    const contact = [customer.phone ? `Phone: ${customer.phone}` : '', customer.city ? `City: ${customer.city}` : '']
      .filter(Boolean).join('  |  ');
    if (contact) doc.text(doc.splitTextToSize(contact, contentWidth), margin, y);
    doc.setFontSize(8);
    doc.text(`Generated: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`, pageWidth - margin, 16, { align: 'right' });
  };

  const sorted = [...entries].sort((a, b) =>
    a.entry_date === b.entry_date ? a.created_at.localeCompare(b.created_at) : a.entry_date.localeCompare(b.entry_date)
  );
  let running = 0;
  const rows = sorted.map(entry => {
    running += signedAmount(entry);
    const orderLabel = entry.order_id ? `\nOrder #${orderNumbers[entry.order_id] ?? ''}` : '';
    return [
      entry.entry_date,
      entry.entry_type,
      `${entry.notes ?? '—'}${orderLabel}`,
      entry.entry_type === 'Amount Received' ? '' : fmt(Number(entry.amount)),
      entry.entry_type === 'Amount Received' ? fmt(Number(entry.amount)) : '',
      balanceLabel(running),
    ];
  });

  autoTable(doc, {
    head: [['Date', 'Type', 'Notes', 'Sale', 'Received', 'Balance']],
    body: rows.length ? rows : [['', '', 'No entries', '', '', '']],
    startY: headerHeight,
    margin: { top: headerHeight, right: margin, bottom: 18, left: margin },
    theme: 'grid',
    styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 2.5, lineColor: [226, 232, 240], textColor: [15, 23, 42] },
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold' },
    columnStyles: {
      0: { cellWidth: 23 },
      1: { cellWidth: 28 },
      2: { cellWidth: 'auto' },
      3: { halign: 'right', cellWidth: 26 },
      4: { halign: 'right', cellWidth: 26 },
      5: { halign: 'right', cellWidth: 32 },
    },
    didDrawPage: drawHeader,
  });

  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  if (finalY > pageHeight - 28) {
    doc.addPage();
    drawHeader();
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `Final Balance: ${balanceLabel(running)}`,
    pageWidth - margin,
    finalY > pageHeight - 28 ? headerHeight : finalY + 10,
    { align: 'right' },
  );

  doc.save(customerStatementFilename(customer.customer_name));
}
