import RazorpayCheckout from 'react-native-razorpay';
import { supabase } from './supabase';
import type { PaymentResult } from './razorpay.types';

const RAZORPAY_KEY_ID = process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID!;

export type { PaymentResult } from './razorpay.types';

export async function initiateOrderPayment(params: {
  orderId: string;
  totalAmount: number;
  chefName: string;
  userPhone: string;
}): Promise<PaymentResult> {
  const { data: rzpOrder, error } = await supabase.functions.invoke('create-payment', {
    body: {
      amount: params.totalAmount,
      order_id: params.orderId,
      chef_name: params.chefName,
    },
  });
  if (error) throw new Error('Failed to create payment order');

  return RazorpayCheckout.open({
    key: RAZORPAY_KEY_ID,
    amount: params.totalAmount * 100,
    currency: 'INR',
    order_id: rzpOrder.id,
    name: 'ChefLink',
    description: `Order from ${params.chefName}`,
    prefill: { contact: params.userPhone },
    theme: { color: '#E8821C' },
  }) as Promise<PaymentResult>;
}
