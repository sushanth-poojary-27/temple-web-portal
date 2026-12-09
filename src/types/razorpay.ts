import type { ReceiptData } from "@/utils/generateReceipt";

export interface SankalpaMember {
  name: string;
  rashi?: string;
  nakshatra?: string;
}

export interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id?: string;
  razorpay_signature?: string;
}

export interface RazorpayFailureResponse {
  error?: {
    code?: string;
    description?: string;
    reason?: string;
  };
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id?: string;
  image?: string;
  handler: (response: RazorpaySuccessResponse) => void;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color: string;
  };
}

export interface RazorpayInstance {
  open: () => void;
  on: (
    event: "payment.failed",
    callback: (response: RazorpayFailureResponse) => void
  ) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

export type PaymentFlowType = "seva" | "donation";

export interface CreateRazorpayOrderRequest {
  flowType?: PaymentFlowType;
  sevaId?: string;
  sevaDate?: string;
  amount?: number;
  purpose?: string;
  members?: SankalpaMember[];
  bookedBy?: string;
  donorName?: string;
  rashi?: string;
  nakshatra?: string;
  phone: string;
  email: string;
  street?: string;
  pincode?: string;
  city?: string;
  state?: string;
  address: string;
}

export interface CreateRazorpayOrderResponse {
  ok: boolean;
  mode?: "order" | "client_test";
  flowType?: PaymentFlowType;
  keyId?: string;
  orderId?: string | null;
  sevaId?: string;
  sevaName?: string;
  unitPrice?: number;
  memberCount?: number;
  totalAmount?: number;
  amountInPaise?: number;
  error?: string;
}

export interface VerifyRazorpayPaymentRequest {
  flowType?: PaymentFlowType;
  razorpay_payment_id: string;
  razorpay_order_id?: string;
  razorpay_signature?: string;
  sevaId?: string;
  sevaDate?: string;
  amount?: number;
  purpose?: string;
  members?: SankalpaMember[];
  bookedBy?: string;
  donorName?: string;
  rashi?: string;
  nakshatra?: string;
  phone: string;
  email: string;
  street?: string;
  pincode?: string;
  city?: string;
  state?: string;
  address: string;
}

export interface VerifyRazorpayPaymentResponse {
  ok: boolean;
  verified?: boolean;
  receipt?: ReceiptData;
  error?: string;
}
