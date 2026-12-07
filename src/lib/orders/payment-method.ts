/** Channels collected by Beam. PromptPay is the QR / PromptPay rail. */
const BEAM_PAYMENT_METHODS = new Set(['promptpay', 'credit_card', 'truemoney', 'shopeepay']);

export function isBeamPaymentMethod(method: string | null | undefined): boolean {
  return method != null && BEAM_PAYMENT_METHODS.has(method);
}
