// Run: node lib/payment.test.ts
import assert from "node:assert/strict";
import { monthlyPayment } from "./payment.ts";

// $20,000 at 6% over 60 months is the textbook $386.66.
assert.equal(monthlyPayment(20000, { apr: 6, months: 60, downPaymentPct: 0 }), 387);
// Down payment lowers the financed amount.
assert.equal(monthlyPayment(25000, { apr: 6, months: 60, downPaymentPct: 20 }), 387);
// 0% APR must not divide by zero.
assert.equal(monthlyPayment(12000, { apr: 0, months: 60, downPaymentPct: 0 }), 200);
console.log("payment: ok");
