{
const P = window.POHON, BULAN = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const AKHIR = 2035, f = x => x.toLocaleString("id-ID", { maximumFractionDigits: 2 });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = id => document.getElementById(id);

// Semua kegiatan, TM diulang tiap tahun sampai AKHIR
const EV = [];
for (const t of window.TAHAP) {
  const ys = t.ulang ? Array.from({ length: AKHIR - t.tahun + 1 }, (_, i) => t.tahun + i) : [t.tahun];
  for (const y of ys) for (const [d, p, k, c, ke] of t.ev) for (let m = +d.slice(5, 7); m <= (ke || +d.slice(5, 7)); m++) {
    const tgl = `${y}-${String(m).padStart(2, "0")}${d.slice(7)}`;
    EV.push({ tgl, t, p, k, c, id: tgl + "|" + p });
  }
}
EV.sort((a, b) => a.tgl.localeCompare(b.tgl));

let done = {};
try { done = JSON.parse(localStorage.getItem("pupuk-selesai") || "{}"); } catch (e) {}
const save = () => { try { localStorage.setItem("pupuk-selesai", JSON.stringify(done)); } catch (e) {} };

const now = new Date();
const pad = n => String(n).padStart(2, "0");
const hariIni = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
let y = now.getFullYear() < 2027 ? 2027 : Math.min(now.getFullYear(), AKHIR), m = now.getFullYear() < 2027 ? 1 : now.getMonth();

$("pohon2").textContent = P;
$("lokasi").textContent = `${window.LOKASI}, ${P} pohon/ha.`;
$("tahun").innerHTML = Array.from({ length: AKHIR - 2026 }, (_, i) => `<option>${2027 + i}</option>`).join("");

const tahapDi = yr => yr === 2027 ? "TBM-1" : yr === 2028 ? "TBM-2" : yr === 2029 ? "TBM-3" : "TM";

function kalender() {
  $("tahun").value = y;
  $("judul").textContent = `${BULAN[m]} ${y} (${tahapDi(y)})`;
  $("strip").innerHTML = BULAN.map((b, i) => {
    const n = EV.filter(e => e.tgl.startsWith(`${y}-${pad(i + 1)}`) && e.k != null).length;
    return `<button class="s${window.MUSIM[i]}${i === m ? " cur" : ""}" data-m="${i}"><b>${b.slice(0, 3)}</b>${n ? n + " pupuk" : "–"}</button>`;
  }).join("");
  const awal = (new Date(y, m, 1).getDay() + 6) % 7, jml = new Date(y, m + 1, 0).getDate();
  let h = "";
  for (let i = 0; i < awal; i++) h += `<div class="x"></div>`;
  for (let d = 1; d <= jml; d++) {
    const tgl = `${y}-${pad(m + 1)}-${pad(d)}`, es = EV.filter(e => e.tgl === tgl);
    h += `<div class="${tgl === hariIni ? "td" : ""}${es.length ? " ada" : ""}" data-tgl="${tgl}" role="button" tabindex="0"><span class="d">${d}</span>${es.map(e => `<i class="${done[e.id] ? "done" : ""}" style="background:${e.t.warna}" title="${esc(e.p)}">${esc(e.p)}</i>`).join("")}</div>`;
  }
  $("grid").innerHTML = h;
  const es = EV.filter(e => e.tgl.startsWith(`${y}-${pad(m + 1)}`));
  const st = window.MUSIM[m], pesan = st === 1 ? "Waktu memupuk: pastikan tanah lembap." : st === 0 ? "Boleh memupuk bila tanah lembap; cek hujan." : "Bulan ini jangan memupuk.";
  const kg = es.filter(e => e.k != null).reduce((s, e) => s + e.k * P, 0);
  $("agenda").innerHTML = `<h3>Kegiatan ${BULAN[m]} ${y}</h3><p>${pesan}</p>` +
    (kg ? `<p><span class="big">${f(kg)} kg</span> pupuk per hektar bulan ini</p>` : "") +
    (es.length ? es.map((e, i) => `<div class="ev${done[e.id] ? " done" : ""}" data-tgl="${e.tgl}"><input type="checkbox" id="c${i}" data-id="${esc(e.id)}"${done[e.id] ? " checked" : ""}>
      <div><label for="c${i}" class="t"><span class="tg">${+e.tgl.slice(8)} ${BULAN[m]}</span>${esc(e.p)} <em style="background:${e.t.warna}">${esc(e.t.nama)}</em></label>
      <p class="k">${e.k != null ? `Dosis ${f(e.k)} kg per pohon, atau ${f(e.k * P)} kg per hektar (${f(Math.ceil(e.k * P / 5) / 10)} karung 50 kg).` : "Kegiatan perawatan, bukan pupuk."}</p>
      ${e.c ? `<p class="k">Catatan: ${esc(e.c)}.</p>` : ""}
      ${done[e.id] ? `<div class="foto" data-f="${esc(e.id)}"></div><label class="up">Tambah foto kegiatan (opsional)<input type="file" accept="image/*" capture="environment" data-up="${esc(e.id)}" class="vh"></label>` : ""}</div></div>`).join("")
      : `<p class="empty">Tidak ada pemupukan bulan ini.</p>`);
  isiFoto();
}

let tahapAktif = "lubang";
function tahap() {
  const t = window.TAHAP.find(x => x.id === tahapAktif), tot = {};
  t.ev.forEach(([, p, k]) => { if (k != null) tot[p] = (tot[p] || 0) + k; });
  const tgl = d => { const [yy, mm, dd] = d.split("-"); return `${+dd} ${BULAN[mm - 1].slice(0, 3)}${t.ulang ? "" : " " + yy}`; };
  $("v-tahap").innerHTML = `<h2>Dosis per tahap</h2><div class="tabs">${window.TAHAP.map(x => `<button data-t="${x.id}" class="${x.id === tahapAktif ? "on" : ""}">${x.nama} ${x.ulang ? x.tahun + "+" : x.tahun}</button>`).join("")}</div>` +
    (t.ket ? `<p class="note">${esc(t.ket)}</p>` : "") +
    `<table class="stack"><thead><tr><th>Tanggal</th><th>Pupuk atau kegiatan</th><th>kg/pohon</th><th>kg/ha</th><th>Karung 50 kg</th><th>Catatan</th></tr></thead><tbody>` +
    [...t.ev].sort((a, b) => a[0].localeCompare(b[0])).map(([d, p, k, c, ke]) => `<tr><td>${tgl(d)}${ke ? `, lalu tiap bulan sampai ${BULAN[ke - 1]}` : ""}</td><td>${esc(p)}</td><td class="n">${k != null ? f(k) : ""}</td><td class="n">${k != null ? f(k * P) : ""}</td><td class="n">${k != null ? f(Math.ceil(k * P / 5) / 10) : ""}</td><td>${esc(c)}</td></tr>`).join("") +
    Object.entries(tot).map(([p, k]) => `<tr class="t"><td>Total</td><td>${esc(p)}</td><td class="n">${f(k)}</td><td class="n">${f(k * P)}</td><td class="n">${f(Math.ceil(k * P / 5) / 10)}</td><td></td></tr>`).join("") +
    `</tbody></table>`;
}

function hujan() {
  const mx = Math.max(...window.HUJAN.map(x => x[1]));
  $("rain").innerHTML = window.HUJAN.map(([b, v]) => `<div title="${b}: ${v} mm"><span style="height:${Math.max(v / mx * 85, 1)}%;background:var(${v < 100 ? "--no" : v < 200 ? "--mid" : "--ok"});${v < 100 ? "" : ""}"></span><b>${BULAN[+b.slice(5) - 1].slice(0, 1)}${b.slice(5) === "01" ? "<br>" + b.slice(2, 4) : ""}</b></div>`).join("");
}

const VIEWS = ["kalender", "tahap", "panduan", "hujan"];
function route() {
  const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "kalender";
  for (const x of VIEWS) $("v-" + x).hidden = x !== v;
  for (const a of document.querySelectorAll("#nav a")) a.classList.toggle("on", a.getAttribute("href") === "#" + v);
  if (v === "kalender") kalender(); else if (v === "tahap") tahap(); else if (v === "hujan") hujan();
}

const geser = n => { m += n; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } if (y < 2027) { y = 2027; m = 0; } if (y > AKHIR) { y = AKHIR; m = 11; } kalender(); };
const pilihHari = e => {
  const c = e.target.closest("#grid [data-tgl]"); if (!c || (e.key && e.key !== "Enter" && e.key !== " ")) return;
  if (e.key) e.preventDefault();
  const ev = [...document.querySelectorAll(`#agenda .ev[data-tgl="${c.dataset.tgl}"]`)];
  document.querySelectorAll("#agenda .ev.sorot").forEach(x => x.classList.remove("sorot"));
  ev.forEach(x => x.classList.add("sorot"));
  let n = $("pilih"); if (!n) { n = document.createElement("p"); n.id = "pilih"; $("agenda").prepend(n); }
  const d = c.dataset.tgl; n.textContent = `${+d.slice(8)} ${BULAN[+d.slice(5, 7) - 1]}: ` + (ev.length ? `${ev.length} kegiatan, ditandai di bawah.` : "tidak ada kegiatan.");
  (ev[0] || n).scrollIntoView({ behavior: "smooth", block: "center" });
};
$("grid").addEventListener("click", pilihHari);
$("grid").addEventListener("keydown", pilihHari);
$("prev").addEventListener("click", () => geser(-1));
$("next").addEventListener("click", () => geser(1));
$("today").addEventListener("click", () => { if (now.getFullYear() >= 2027) { y = Math.min(now.getFullYear(), AKHIR); m = now.getMonth(); } else { y = 2027; m = 1; } kalender(); });
$("tahun").addEventListener("change", e => { y = +e.target.value; kalender(); });
$("strip").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { m = +b.dataset.m; kalender(); } });
// Foto kegiatan, diperkecil ke sisi panjang 1280 px.
// Dengan window.FOTO_URL: disimpan di Supabase Storage (bucket privat, perlu PIN). Tanpa itu: di browser ini (IndexedDB).
const DRIVE = window.FOTO_URL, pin = () => { try { return sessionStorage.getItem("pin") || ""; } catch (e) { return ""; } };
const DB = new Promise((ok, no) => { try { const r = indexedDB.open("pupuk-foto", 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } });
const tx = async (mode, fn) => { const d = await DB; return new Promise((ok, no) => { const t = d.transaction("f", mode), q = fn(t.objectStore("f")); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); }); };
const lokal = id => tx("readonly", st => st.get(id)).then(v => v || []);
const kirim = async o => { const r = await (await fetch(DRIVE, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ pin: pin(), ...o }) })).json(); if (r.error) throw new Error(r.error); return r; };
const FOTO = DRIVE ? {
  daftar: async id => { const r = await (await fetch(`${DRIVE}?pin=${encodeURIComponent(pin())}&id=${encodeURIComponent(id)}`)).json(); if (r.error) throw new Error(r.error); return r.foto.map(f => ({ src: f.url, key: f.fid })); },
  tambah: (id, u) => kirim({ id, data: u.split(",")[1] }),
  hapus: (id, key) => kirim({ hapus: key })
} : {
  daftar: async id => (await lokal(id)).map((u, i) => ({ src: u, key: i })),
  tambah: async (id, u) => { const fs = await lokal(id); fs.push(u); await tx("readwrite", st => st.put(fs, id)); },
  hapus: async (id, key) => { const fs = await lokal(id); fs.splice(+key, 1); await tx("readwrite", st => st.put(fs, id)); }
};
async function isiFoto() {
  for (const el of document.querySelectorAll("[data-f]")) {
    el.textContent = DRIVE ? "Memuat foto…" : "";
    let fs = []; try { fs = await FOTO.daftar(el.dataset.f); } catch (e) { el.textContent = "Foto tidak bisa dimuat."; continue; }
    el.innerHTML = fs.map((f, i) => `<figure><img src="${f.src}" alt="Foto kegiatan ${i + 1}"><button type="button" data-del="${esc(f.key)}" aria-label="Hapus foto ${i + 1}">×</button></figure>`).join("");
  }
}
const kecil = file => new Promise((ok, no) => { const img = new Image(); img.onload = () => { const s = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = img.width * s; c.height = img.height * s; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); ok(c.toDataURL("image/jpeg", 0.8)); }; img.onerror = no; img.src = URL.createObjectURL(file); });
$("agenda").addEventListener("change", async e => {
  const up = e.target.dataset.up;
  if (up) {
    const box = document.querySelector(`[data-f="${CSS.escape(up)}"]`);
    try { for (const f of e.target.files) { if (box) box.textContent = "Mengunggah foto…"; await FOTO.tambah(up, await kecil(f)); } }
    catch (er) { alert("Foto gagal disimpan."); }
    isiFoto(); return;
  }
  const id = e.target.dataset.id; if (!id) return; if (e.target.checked) done[id] = 1; else delete done[id]; save(); kalender();
});
$("agenda").addEventListener("click", async e => {
  const b = e.target.closest("[data-del]"); if (!b) return;
  try { await FOTO.hapus(b.closest("[data-f]").dataset.f, b.dataset.del); } catch (er) { alert("Foto gagal dihapus."); }
  isiFoto();
});
$("v-tahap").addEventListener("click", e => { const b = e.target.closest("button[data-t]"); if (b) { tahapAktif = b.dataset.t; tahap(); } });
document.addEventListener("keydown", e => { if ($("v-kalender").hidden || /INPUT|SELECT/.test(document.activeElement.tagName)) return; if (e.key === "ArrowLeft") geser(-1); if (e.key === "ArrowRight") geser(1); });
addEventListener("hashchange", route);
route();
}
