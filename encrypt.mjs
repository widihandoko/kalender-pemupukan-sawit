// Pakai: PIN=xxxx node encrypt.mjs   → baca data.js (lokal, tidak di-commit), tulis enc.json
import { readFileSync, writeFileSync } from "node:fs";
const { subtle } = globalThis.crypto, getRandomValues = a => crypto.getRandomValues(a), pin = process.env.PIN;
if (!pin) { console.error("Set PIN=..."); process.exit(1); }
const salt = getRandomValues(new Uint8Array(16)), iv = getRandomValues(new Uint8Array(12)), iter = 600000;
const key = await subtle.deriveKey({ name: "PBKDF2", salt, iterations: iter, hash: "SHA-256" },
  await subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveKey"]),
  { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
const ct = new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv }, key, readFileSync("data.js")));
const b64 = u => Buffer.from(u).toString("base64");
writeFileSync("enc.json", JSON.stringify({ iter, salt: b64(salt), iv: b64(iv), ct: b64(ct) }));
console.log("enc.json ditulis");
