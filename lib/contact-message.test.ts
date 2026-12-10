// Run: node lib/contact-message.test.ts
import assert from "node:assert/strict";
import { buildContactMessage } from "./contact-message.ts";

const base = { name: " Ana ", phone: "562 555 1234", interest: "A used car", tradeIn: false, preApproval: false };

assert.equal(
  buildContactMessage("Leo", base),
  "Hi Leo, I'm Ana. My phone: 562 555 1234. I'm interested in: A used car."
);
// Each checked box adds its own sentence.
const full = buildContactMessage("Leo", { ...base, tradeIn: true, preApproval: true });
assert.match(full, /I have a car to trade in\./);
assert.match(full, /I want to get pre-approved\./);
console.log("contact-message: ok");
