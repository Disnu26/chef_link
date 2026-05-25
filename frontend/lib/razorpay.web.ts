import type { PaymentResult } from './razorpay.types';

export type { PaymentResult } from './razorpay.types';

export async function initiateOrderPayment(_params: {
  orderId: string;
  totalAmount: number;
  chefName: string;
  userPhone: string;
}): Promise<PaymentResult> {
  throw new Error('Payments are only available in the Expo Go / mobile app, not in the web preview.');
}
