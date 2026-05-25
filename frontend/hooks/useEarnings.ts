import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export interface EarningOrder {
  id: string;
  customer_name: string;
  completed_at: string;
  chef_payout: number;
  total_amount: number;
  platform_fee: number;
}

export interface EarningsSummary {
  orders: EarningOrder[];
  total: number;
  thisMonth: number;
  thisWeek: number;
  totalOrders: number;
  avgPerOrder: number;
}

export function useEarnings(chefProfileId: string | null) {
  return useQuery({
    queryKey: ['earnings', chefProfileId],
    queryFn: async (): Promise<EarningsSummary> => {
      const { data, error } = await (supabase.from('orders') as any)
        .select('id, chef_payout, total_amount, platform_fee, completed_at, created_at, profiles!customer_id(display_name)')
        .eq('chef_id', chefProfileId!)
        .eq('status', 'completed')
        .order('completed_at', { ascending: false });
      if (error) throw error;

      const orders: EarningOrder[] = ((data ?? []) as any[]).map((o: any) => ({
        id: o.id,
        customer_name: o.profiles?.display_name ?? 'Customer',
        completed_at: o.completed_at ?? o.created_at,
        chef_payout: o.chef_payout ?? 0,
        total_amount: o.total_amount ?? 0,
        platform_fee: o.platform_fee ?? 0,
      }));

      const now = new Date();
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      const total = orders.reduce((s, o) => s + o.chef_payout, 0);
      const thisWeek = orders
        .filter((o) => new Date(o.completed_at) >= startOfWeek)
        .reduce((s, o) => s + o.chef_payout, 0);
      const thisMonth = orders
        .filter((o) => new Date(o.completed_at) >= startOfMonth)
        .reduce((s, o) => s + o.chef_payout, 0);

      return {
        orders,
        total,
        thisWeek,
        thisMonth,
        totalOrders: orders.length,
        avgPerOrder: orders.length > 0 ? Math.round(total / orders.length) : 0,
      };
    },
    enabled: !!chefProfileId,
  });
}
