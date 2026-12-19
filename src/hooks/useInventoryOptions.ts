import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { InventoryOption } from '@/utils/inventoryOptions';
export function useInventoryOptions() {
  const { user } = useAuth();
  const client = useQueryClient();
  const key = ['inventory-options', user?.id];
  const query = useQuery({ queryKey: key, enabled: !!user, queryFn: async () => {
    const rows: InventoryOption[] = [];
    for (let offset = 0; ; offset += 1000) {
      const { data, error } = await supabase.from('inventory_master_options').select('*').order('id').range(offset, offset + 999);
      if (error) throw error;
      rows.push(...data as InventoryOption[]);
      if (data.length < 1000) return rows;
    }
  }});
  const mutation = useMutation({ mutationFn: async (option: Partial<InventoryOption>) => {
    const result = option.id ? await supabase.from('inventory_master_options').update({ is_active: option.is_active }).eq('id', option.id) : await supabase.from('inventory_master_options').insert({ kind: option.kind!, option_key: option.option_key!, label: option.label! });
    if (result.error) throw result.error;
  }, onSuccess: () => client.invalidateQueries({ queryKey: key }) });
  return { ...query, options: query.data ?? [], save: mutation.mutateAsync, saving: mutation.isPending };
}
