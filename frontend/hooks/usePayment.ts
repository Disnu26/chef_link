import { useMutation, useQueryClient } from '@tanstack/react-query';
import { NativeModules } from 'react-native';
import { supabase } from '@/lib/supabase';

export function usePayOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      orderId: string;
      amount: number;
      customerId: string;
      customerPhone?: string;
      customerName?: string;
    }) => {
      const { data: rzpData, error: fnError } = await supabase.functions.invoke(
        'razorpay-create-order',
        { body: { amount: vars.amount, orderId: vars.orderId } },
      );
      if (fnError) throw new Error(fnError.message);
      const rz = rzpData as { id: string; key_id: string; error?: string };
      if (rz.error) throw new Error(rz.error);

      // Metro's guardedLoadModule calls ErrorUtils.reportFatalError (bypasses try-catch),
      // so we must check for the native module BEFORE calling require().
      if (!NativeModules.RazorpayEventEmitter) {
        throw Object.assign(
          new Error('Payments require a dev build. Run `expo run:ios` or `expo run:android`.'),
          { code: -1 },
        );
      }
      const RazorpayCheckout: { open: (opts: object) => Promise<{ razorpay_payment_id: string }> } =
        require('react-native-razorpay').default;

      const payment = await RazorpayCheckout.open({
        key: rz.key_id,
        order_id: rz.id,
        amount: Math.round(vars.amount * 100),
        currency: 'INR',
        name: 'ChefLink',
        description: 'Meal Order',
        prefill: { contact: vars.customerPhone ?? '', name: vars.customerName ?? '' },
        theme: { color: '#D97706' },
      });

      const { error: updateErr } = await (supabase.from('orders') as any)
        .update({
          razorpay_order_id: rz.id,
          razorpay_payment_id: payment.razorpay_payment_id,
          payment_status: 'paid',
        })
        .eq('id', vars.orderId);
      if (updateErr) throw updateErr;

      return { paymentId: payment.razorpay_payment_id };
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['order', vars.orderId] });
      qc.invalidateQueries({ queryKey: ['my_orders', vars.customerId] });
    },
  });
}
