import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { sendPushToUser } from '@/hooks/usePushNotifications';
import type { Order, OrderItem, OrderStatus } from '@/types/database';

const STATUS_PUSH: Partial<Record<OrderStatus, { title: string; body: string }>> = {
  accepted:  { title: 'Order Confirmed! 🎉', body: 'Your chef accepted your order.' },
  cooking:   { title: 'Chef is Cooking! 🍳', body: 'Your meal is being prepared.' },
  ready:     { title: 'Order Ready! 🍱', body: 'Your meal is ready for pickup/delivery.' },
  completed: { title: 'Enjoy your meal! 😊', body: 'Your order is complete. Leave a review!' },
  cancelled: { title: 'Order Cancelled', body: 'Your order was cancelled.' },
};

export type OrderWithMeta = Order & {
  items: OrderItem[];
  chef_name?: string;
  customer_name?: string;
};

export function useMyOrders(customerId: string | null) {
  return useQuery({
    queryKey: ['my_orders', customerId],
    queryFn: async () => {
      const { data, error } = await (supabase.from('orders') as any)
        .select('*, order_items(*), chef_profiles!chef_id(profiles!user_id(display_name))')
        .eq('customer_id', customerId!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return ((data ?? []) as any[]).map((o: any) => ({
        ...o,
        chef_name: o.chef_profiles?.profiles?.display_name,
        items: o.order_items ?? [],
        chef_profiles: undefined,
        order_items: undefined,
      })) as OrderWithMeta[];
    },
    enabled: !!customerId,
  });
}

export function useChefOrders(chefProfileId: string | null) {
  return useQuery({
    queryKey: ['chef_orders', chefProfileId],
    queryFn: async () => {
      const { data, error } = await (supabase.from('orders') as any)
        .select('*, order_items(*), profiles!customer_id(display_name)')
        .eq('chef_id', chefProfileId!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return ((data ?? []) as any[]).map((o: any) => ({
        ...o,
        customer_name: o.profiles?.display_name,
        items: o.order_items ?? [],
        profiles: undefined,
        order_items: undefined,
      })) as OrderWithMeta[];
    },
    enabled: !!chefProfileId,
  });
}

export function useOrder(orderId: string | null) {
  return useQuery({
    queryKey: ['order', orderId],
    queryFn: async () => {
      const { data, error } = await (supabase.from('orders') as any)
        .select('*, order_items(*), chef_profiles!chef_id(profiles!user_id(display_name))')
        .eq('id', orderId!)
        .single();
      if (error) throw error;
      return {
        ...data,
        chef_name: data.chef_profiles?.profiles?.display_name,
        items: data.order_items ?? [],
        chef_profiles: undefined,
        order_items: undefined,
      } as OrderWithMeta;
    },
    enabled: !!orderId,
  });
}

export function usePlaceOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      customerId: string;
      chefProfileId: string;
      deliveryType: 'pickup' | 'delivery';
      scheduledFor: string;
      specialNote?: string;
      deliveryAddress?: string;
      deliveryLat?: number | null;
      deliveryLng?: number | null;
      items: Array<{ dishId: string; dishName: string; quantity: number; unitPrice: number }>;
    }) => {
      const totalAmount = payload.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
      const platformFee = Math.round(totalAmount * 0.1);
      const chefPayout = totalAmount - platformFee;

      const { data: order, error: orderErr } = await (supabase.from('orders') as any)
        .insert({
          customer_id: payload.customerId,
          chef_id: payload.chefProfileId,
          delivery_type: payload.deliveryType,
          scheduled_for: payload.scheduledFor,
          special_note: payload.specialNote ?? null,
          delivery_address: payload.deliveryAddress ?? null,
          delivery_lat: payload.deliveryLat ?? null,
          delivery_lng: payload.deliveryLng ?? null,
          total_amount: totalAmount,
          platform_fee: platformFee,
          chef_payout: chefPayout,
        })
        .select()
        .single();
      if (orderErr) throw orderErr;

      const itemRows = payload.items.map((i) => ({
        order_id: order.id,
        dish_id: i.dishId,
        dish_name: i.dishName,
        quantity: i.quantity,
        unit_price: i.unitPrice,
      }));
      const { error: itemsErr } = await supabase.from('order_items').insert(itemRows as any);
      if (itemsErr) throw itemsErr;

      return order as Order;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['my_orders', vars.customerId] });
    },
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      orderId: string;
      status: OrderStatus;
      chefProfileId?: string;
      customerId?: string;
    }) => {
      const patch: Record<string, unknown> = { status: payload.status };
      if (payload.status === 'accepted') patch.accepted_at = new Date().toISOString();
      if (payload.status === 'cooking') patch.cooking_started_at = new Date().toISOString();
      if (payload.status === 'ready') patch.ready_at = new Date().toISOString();
      if (payload.status === 'completed') patch.completed_at = new Date().toISOString();
      if (payload.status === 'cancelled') {
        patch.cancelled_at = new Date().toISOString();
        patch.cancel_reason = 'Cancelled by user';
      }
      const { error } = await (supabase.from('orders') as any).update(patch).eq('id', payload.orderId);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['order', vars.orderId] });
      if (vars.chefProfileId) qc.invalidateQueries({ queryKey: ['chef_orders', vars.chefProfileId] });
      if (vars.customerId) qc.invalidateQueries({ queryKey: ['my_orders', vars.customerId] });
      const push = STATUS_PUSH[vars.status];
      if (push && vars.customerId) {
        sendPushToUser(vars.customerId, push.title, push.body);
      }
    },
  });
}
