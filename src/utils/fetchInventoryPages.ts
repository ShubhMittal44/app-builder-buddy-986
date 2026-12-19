import { supabase } from '@/integrations/supabase/client';
export async function fetchInventoryPages(table: string, order = 'id') {
 const rows: any[]=[];
 for(let offset=0;;offset+=1000){const {data,error}=await supabase.from(table as any).select('*').order(order).order('id').range(offset,offset+999);if(error)return {data:null,error};rows.push(...data);if(data.length<1000)return {data:rows,error:null};}
}
