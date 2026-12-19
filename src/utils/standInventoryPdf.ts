import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { supabase } from '@/integrations/supabase/client';
export interface StandReportRow { stand_id: string; company: string; glass_type: string; thickness: string; color: string | null; length: number; breadth: number; unit: string; quantity: number }
export interface StandSnapshot { generated_at: string; stands: { id: string; stand_number: string; is_active: boolean }[]; rows: StandReportRow[] }
const compare = (a: string, b: string) => a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' });
export function groupStandReport(snapshot: StandSnapshot) {
  return [...snapshot.stands].sort((a,b) => compare(a.stand_number,b.stand_number) || compare(a.id,b.id)).map(stand => {
    const map = new Map<string, StandReportRow>();
    snapshot.rows.filter(r => r.stand_id === stand.id && Number(r.quantity) > 0).forEach(r => {
      const key = JSON.stringify([r.company,r.glass_type,r.thickness,r.color ?? '',Number(r.length),Number(r.breadth),r.unit]);
      const old = map.get(key); map.set(key,{ ...r, quantity: Number(r.quantity) + (old?.quantity ?? 0) });
    });
    const rows = [...map.values()].sort((a,b) => compare(a.company,b.company) || compare(a.glass_type,b.glass_type) || compare(a.thickness,b.thickness) || compare(a.color ?? '',b.color ?? '') || Number(a.length)-Number(b.length) || Number(a.breadth)-Number(b.breadth) || compare(a.unit,b.unit));
    return { ...stand, rows, total: rows.reduce((n,r) => n+r.quantity,0) };
  });
}
export function createStandPdf(snapshot: StandSnapshot) {
  const groups = groupStandReport(snapshot);
  const doc = new jsPDF({ orientation: 'landscape', format: 'a4' });
  const h = doc.internal.pageSize.getHeight(), w = doc.internal.pageSize.getWidth();
  const generated = new Date(snapshot.generated_at).toLocaleString('en-IN',{ timeZone: 'Asia/Kolkata' });
  let y = 40;
  const header = () => { doc.setFont('helvetica','bold'); doc.setFontSize(16); doc.text('RAMA GLASS HOUSE',14,15); doc.setFontSize(12); doc.text('STAND-WISE INVENTORY REPORT',14,23); doc.setFont('helvetica','normal'); doc.setFontSize(9); doc.text(`Generated On: ${generated} (Asia/Kolkata)`,14,30); };
  header();
  for (const group of groups) {
    if (y > h-48) { doc.addPage(); header(); y=40; }
    const title = `STAND ${group.stand_number}${group.is_active ? '' : ' (Inactive)'}`;
    doc.setFont('helvetica','bold'); doc.setFontSize(11); doc.text(title,14,y); y+=5;
    if (group.rows.length) {
      autoTable(doc,{ startY:y, margin:{ top:45,bottom:18,left:14,right:14 }, head:[['S.No.','Company','Glass Type','Thickness','Colour','Sheet Size','Sheets']], body:group.rows.map((r,i) => [i+1,r.company,r.glass_type,r.thickness,r.color || '—',`${r.length} × ${r.breadth} ${r.unit}`,r.quantity]), styles:{fontSize:9,cellPadding:2.5,overflow:'linebreak'}, headStyles:{fillColor:[30,64,175]}, columnStyles:{0:{cellWidth:15},3:{cellWidth:25},4:{cellWidth:28},5:{cellWidth:38},6:{cellWidth:23,halign:'right'}}, rowPageBreak:'avoid', showHead:'everyPage', willDrawPage:(data) => { if(data.pageNumber>1){header(); doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text(title,14,39);} } });
      y=(doc as any).lastAutoTable.finalY+7;
    } else { doc.setFont('helvetica','normal');doc.setFontSize(9);doc.text('Empty stand — zero sheets',14,y+4);y+=12; }
    if(y>h-22){doc.addPage();header();y=40;}
    doc.setFont('helvetica','bold');doc.setFontSize(10);doc.text(`Total Sheets in Stand ${group.stand_number}: ${group.total}`,14,y);y+=13;
  }
  if(y>h-24){doc.addPage();header();y=40;}
  doc.setFontSize(12);doc.text(`GRAND TOTAL SHEETS: ${groups.reduce((n,g)=>n+g.total,0)}`,14,y);
  for(let page=1;page<=doc.getNumberOfPages();page++){doc.setPage(page);doc.setFont('helvetica','normal');doc.setFontSize(8);doc.text(`Page ${page} of ${doc.getNumberOfPages()}`,w-14,h-8,{align:'right'});}
  return doc;
}
export async function downloadStandInventory() {
  const {data,error}=await supabase.rpc('admin_stand_inventory_snapshot');
  if(error) throw error;
  const snapshot=data as unknown as StandSnapshot;
  const date=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  createStandPdf(snapshot).save(`RGH_Stand_Wise_Inventory_${date}.pdf`);
}
