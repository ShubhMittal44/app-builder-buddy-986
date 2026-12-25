import { describe,expect,test } from 'bun:test';
import { specificationAllowed,selectableOptions,remainingReview,type InventoryOption } from './inventoryOptions';
import { groupStandReport,createStandPdf,type StandSnapshot } from './standInventoryPdf';
const option=(kind:InventoryOption['kind'],key:string,active=false):InventoryOption=>({id:key,kind,option_key:key,label:key,is_active:active});
describe('non-destructive master choices',()=>{
 test('hiding one combination does not hide individual dimensions',()=>{const opts=[option('size','4|8|inch')];expect(specificationAllowed(opts,{length:4,breadth:8,unit:'inch'})).toBe(false);expect(specificationAllowed(opts,{length:4,breadth:8,unit:'ft'})).toBe(true);expect(specificationAllowed(opts,{length:4,breadth:10,unit:'inch'})).toBe(true);});
 test('existing inactive specification remains valid for editing/movements',()=>{const size={length:4,breadth:8,unit:'inch'};expect(specificationAllowed([option('unit','inch')],size,size)).toBe(true);});
 test('changing saved dimensions to hidden specification is refused',()=>expect(specificationAllowed([option('length','4')],{length:4,breadth:8,unit:'ft'},{length:6,breadth:8,unit:'ft'})).toBe(false));
 test('reactivation allows new selection',()=>expect(specificationAllowed([option('size','4|8|inch',true)],{length:4,breadth:8,unit:'inch'})).toBe(true));
 test('shared unit hiding affects all new sizes only',()=>expect(specificationAllowed([option('unit','inch')],{length:7,breadth:10,unit:'inch'})).toBe(false));
 test('inactive choices excluded except selected historical value',()=>{expect(selectableOptions([option('length','4'),option('length','8',true)],'length')).toEqual(['8']);expect(selectableOptions([option('length','4')],'length','4')).toEqual(['4']);});
});
describe('individual remaining review order',()=>{
 const pending=[{id:'1',status:'pending'},{id:'2',status:'approved'},{id:'3',status:'rejected'},{id:'4',status:'pending'}];
 test('starting second continues below it, skipping handled requests',()=>expect(remainingReview(['2','3','4'],'2',pending)).toBe('4'));
 test('end does not wrap back to first pending',()=>expect(remainingReview(['2','3','4'],'4',pending)).toBeNull());
 test('unknown current never restarts queue',()=>expect(remainingReview(['2'],'x',pending)).toBeNull());
 test('five requests advance from second through approved and rejected decisions',()=>{
  const rows=Array.from({length:5},(_,i)=>({id:String(i+1),status:'pending'}));
  const sequence=['2','3','4','5'];
  rows[1].status='approved';expect(remainingReview(sequence,'2',rows)).toBe('3');
  rows[2].status='rejected';expect(remainingReview(sequence,'3',rows)).toBe('4');
  rows[3].status='approved';expect(remainingReview(sequence,'4',rows)).toBe('5');
  rows[4].status='approved';expect(remainingReview(sequence,'5',rows)).toBeNull();
 });
 test('seventh of ten continues in captured order after refresh reorders rows',()=>{
  const rows=Array.from({length:10},(_,i)=>({id:String(i+1),status:'pending'})).reverse();
  expect(remainingReview(['7','8','9','10'],'7',rows)).toBe('8');
 });
 test('filtered queue excludes newly arrived or earlier pending requests',()=>{
  expect(remainingReview(['7','9'],'7',[{id:'1',status:'pending'},{id:'8',status:'pending'},{id:'9',status:'pending'}])).toBe('9');
 });
});
const snapshot:StandSnapshot={generated_at:'2026-12-19T21:46:00Z',stands:[{id:'10',stand_number:'10',is_active:false},{id:'2',stand_number:'2',is_active:true},{id:'1',stand_number:'1',is_active:true}],rows:[{stand_id:'2',company:'Gold Plus',glass_type:'Mirror',thickness:'8 mm',color:'Grey',length:6,breadth:8,unit:'ft',quantity:12},{stand_id:'2',company:'AIS',glass_type:'Plain',thickness:'5 mm',color:'Clear',length:8,breadth:12,unit:'ft',quantity:20},{stand_id:'2',company:'AIS',glass_type:'Plain',thickness:'5 mm',color:'Clear',length:8,breadth:12,unit:'ft',quantity:5}]};
describe('stand-wise report',()=>{
 test('numeric stand order, empty/inactive stands and exact matching aggregation',()=>{const groups=groupStandReport(snapshot);expect(groups.map(g=>g.stand_number)).toEqual(['1','2','10']);expect(groups[0].total).toBe(0);expect(groups[2].is_active).toBe(false);expect(groups[1].rows.map(r=>r.company)).toEqual(['AIS','Gold Plus']);expect(groups[1].rows[0].quantity).toBe(25);expect(groups.reduce((n,g)=>n+g.total,0)).toBe(37);});
 test('live stand quantities only; input is not mutated',()=>{const before=JSON.stringify(snapshot);groupStandReport(snapshot);expect(JSON.stringify(snapshot)).toBe(before);});
 test('printable PDF has all totals and pages',()=>{const pdf=createStandPdf(snapshot);expect(pdf.output()).toContain('GRAND TOTAL SHEETS: 37');expect(pdf.output()).toContain('STAND 10');expect(pdf.output()).toContain('Page 1 of 1');});
});

test('large stand tables repeat headers and include page numbers',()=>{const big={...snapshot,rows:Array.from({length:150},(_,i)=>({...snapshot.rows[0],company:`Company ${i}`,quantity:1}))};const doc=createStandPdf(big);expect(doc.getNumberOfPages()).toBeGreaterThan(1);expect(doc.output()).toContain('GRAND TOTAL SHEETS: 150');expect(doc.output()).toContain(`Page 1 of ${doc.getNumberOfPages()}`);});
