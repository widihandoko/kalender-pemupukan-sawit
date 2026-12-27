{
// Data jadwal terenkripsi (AES-GCM, kunci dari PIN via PBKDF2). Tanpa PIN, isinya tidak terbaca.
const $ = id => document.getElementById(id);
const te = new TextEncoder(), b = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function buka(pin) {
  const e = await (await fetch("enc.json", { cache: "no-store" })).json();
  const k = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: b(e.salt), iterations: e.iter, hash: "SHA-256" },
    await crypto.subtle.importKey("raw", te.encode(pin), "PBKDF2", false, ["deriveKey"]),
    { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  const js = new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b(e.iv) }, k, b(e.ct)));
  new Function(js)();
  for (const id of ["nav", "isi", "kaki"]) $(id).hidden = false;
  $("kunci").remove();
  const s = document.createElement("script"); s.src = "app.js?v=3"; document.body.append(s);
}
async function coba(pin, diam) {
  try { await buka(pin); try { sessionStorage.setItem("pin", pin); } catch (e) {} }
  catch (e) { if (!diam) $("salah").textContent = "PIN salah."; try { sessionStorage.removeItem("pin"); } catch (e) {} }
}
$("kunci").addEventListener("submit", e => { e.preventDefault(); $("salah").textContent = ""; coba($("pin").value); });
let p = null; try { p = sessionStorage.getItem("pin"); } catch (e) {}
if (p) coba(p, true);
}
