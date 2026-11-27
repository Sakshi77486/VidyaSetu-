import { CONFIG } from '../config.js';

/**
 * ============================================================================
 * PRODUCTION SECURITY NOTE (RAZORPAY PAYMENT VERIFICATION)
 * ============================================================================
 * In a live production deployment:
 * 1. NEVER trust client-side payment success flags alone.
 * 2. Order creation (POST /api/razorpay/create-order) MUST happen on a secure
 *    backend server using your Razorpay Key Secret.
 * 3. Payment signature verification (HMAC-SHA256 of order_id + "|" + payment_id)
 *    and Razorpay Webhooks (payment.captured) MUST be validated server-side
 *    before marking any registration as "Paid" in your database.
 * ============================================================================
 */

interface RazorpayCheckoutOptions {
  amountInRupees: number;
  name: string;
  email: string;
  mobile: string;
  description: string;
}

export interface RazorpayResult {
  success: boolean;
  paymentId: string;
  isDemo: boolean;
  error?: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function isRealRazorpayKey(key: string): boolean {
  if (!key) return false;
  if (key.includes('XXXX') || key.includes('YOUR_KEY')) return false;
  return key.startsWith('rzp_test_') || key.startsWith('rzp_live_');
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function isRazorpayDemoMode(): boolean {
  return !isRealRazorpayKey(CONFIG.razorpayKey);
}

export async function processRazorpayPayment(
  options: RazorpayCheckoutOptions
): Promise<RazorpayResult> {
  // Demo Mode fallback when placeholder key (rzp_test_XXXX) is active
  if (isRazorpayDemoMode()) {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const randomCode = Math.floor(100000 + Math.random() * 900000);
    return {
      success: true,
      paymentId: `demo_pay_${randomCode}`,
      isDemo: true,
    };
  }

  // Real Razorpay Checkout flow when valid key is configured in src/config.js
  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    return {
      success: false,
      paymentId: '',
      isDemo: false,
      error: 'Unable to load Razorpay Checkout. Please check your internet connection or use UPI.',
    };
  }

  return new Promise((resolve) => {
    const rzp = new window.Razorpay!({
      key: CONFIG.razorpayKey,
      amount: options.amountInRupees * 100, // paise
      currency: 'INR',
      name: CONFIG.brandName,
      description: options.description,
      prefill: {
        name: options.name,
        email: options.email,
        contact: options.mobile,
      },
      theme: {
        color: '#4F46E5',
      },
      handler: (response: { razorpay_payment_id?: string }) => {
        resolve({
          success: true,
          paymentId: response.razorpay_payment_id || `rzp_${Date.now()}`,
          isDemo: false,
        });
      },
      modal: {
        ondismiss: () => {
          resolve({
            success: false,
            paymentId: '',
            isDemo: false,
            error: 'Payment window was closed before completion.',
          });
        },
      },
    });
    rzp.open();
  });
}
