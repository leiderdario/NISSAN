// Run: node lib/contact-message.test.ts
import assert from "node:assert/strict";
import { buildContactMessage } from "./contact-message.ts";

const request = { name: " Ana ", phone: "562 555 1234", interest: "X" };

assert.equal(buildContactMessage("Angel", request, "en"), "Hi Angel, I'm Ana. My phone: 562 555 1234. I'm looking for: X.");
assert.equal(buildContactMessage("Angel", request, "es"), "Hola Angel, soy Ana. Mi teléfono: 562 555 1234. Estoy buscando: X.");
console.log("contact-message: ok");
