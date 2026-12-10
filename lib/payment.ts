export interface Financing {
  apr: number; // annual rate in %
  months: number;
  downPaymentPct: number;
}

/** Standard amortized loan payment, rounded to whole dollars. Excludes taxes and fees. */
export function monthlyPayment(price: number, { apr, months, downPaymentPct }: Financing): number {
  const principal = price * (1 - downPaymentPct / 100);
  const rate = apr / 100 / 12;
  const payment = rate === 0 ? principal / months : (principal * rate) / (1 - (1 + rate) ** -months);
  return Math.round(payment);
}
