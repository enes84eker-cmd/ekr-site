/* EKR Real Estate – ortak site kodu */
const PHONE = "905458674221";
const SHEET_ID = "1qmT5tji9S0qCGTuQ4-T5hEIDFNHVVfvLVj4cHC86ft8"; // "EKR Web Sitesi - İlanlar" tablosu
const STORE = "https://ekrrealestate.sahibinden.com/";
const AW = "AW-18618807954";
const CONV_WA = AW + "/7uEKCOGX2cYdEJLtka5F";   // WhatsApp tıklaması
const CONV_TEL = AW + "/spSrCOSX2cYdEJLtka5F";  // Telefon tıklaması

/* ---- Çerez onayı (KVKK) + Google Ads ölçümü ---- */
window.dataLayer = window.dataLayer || [];
function gtag(){ dataLayer.push(arguments); }
let consent = null;
try { consent = localStorage.getItem("ekr_consent"); } catch (e) {}
gtag("consent", "default", {
  ad_storage: consent === "yes" ? "granted" : "denied",
  ad_user_data: consent === "yes" ? "granted" : "denied",
  ad_personalization: consent === "yes" ? "granted" : "denied",
  analytics_storage: consent === "yes" ? "granted" : "denied",
  wait_for_update: 500
});
gtag("set", "ads_data_redaction", true);
gtag("set", "url_passthrough", true);
gtag("js", new Date());
gtag("config", AW);
(function () {
  const s = document.createElement("script");
  s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + AW;
  document.head.appendChild(s);
})();
function setConsent(v) {
  try { localStorage.setItem("ekr_consent", v); } catch (e) {}
  const g = v === "yes" ? "granted" : "denied";
  gtag("consent", "update", { ad_storage: g, ad_user_data: g, ad_personalization: g, analytics_storage: g });
  const b = document.getElementById("cookie"); if (b) b.remove();
}
if (!consent) {
  document.addEventListener("DOMContentLoaded", () => {
    const b = document.createElement("div");
    b.id = "cookie";
    b.innerHTML = `<p>Sitemizi geliştirmek ve reklamlarımızın sonucunu ölçmek için çerez kullanıyoruz. <a href="/gizlilik/">Ayrıntılar</a></p>
      <div><button class="btn btn-ghost" data-c="no">Reddet</button><button class="btn btn-red" data-c="yes">Kabul Et</button></div>`;
    b.querySelectorAll("button").forEach(x => x.addEventListener("click", () => setConsent(x.dataset.c)));
    document.body.appendChild(b);
  });
}
let lastConv = 0;
function conv(to) {
  const now = Date.now(); if (now - lastConv < 1500) return; lastConv = now;
  gtag("event", "conversion", { send_to: to });
}

/* ---- Yardımcılar ---- */
const wa = (msg) => "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(msg);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm = s => String(s ?? "").trim().toLocaleLowerCase("tr");
const fmtPrice = v => { const n = Number(String(v).replace(/[^\d]/g, "")); return n ? n.toLocaleString("tr-TR") + " ₺" : esc(v); };
const safeUrl = u => /^https?:\/\//i.test(String(u || "").trim()) ? String(u).trim() : "";

const PAGE_MSG = document.body.dataset.msg || "Merhaba, web sitenizden ulaşıyorum. Bilgi almak istiyorum.";
document.querySelectorAll(".wa-link").forEach(a => a.href = wa(a.dataset.msg || PAGE_MSG));
document.addEventListener("click", e => {
  const a = e.target.closest("a"); if (!a) return;
  if (/wa\.me|whatsapp/i.test(a.href)) conv(CONV_WA);
  else if (a.href.startsWith("tel:")) conv(CONV_TEL);
}, true);
const yr = document.getElementById("yr"); if (yr) yr.textContent = new Date().getFullYear();
const burger = document.getElementById("burger"), menu = document.getElementById("menu");
if (burger) {
  burger.addEventListener("click", () => menu.classList.toggle("open"));
  menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => menu.classList.remove("open")));
}

/* ---- İlanlar (Google Sheet) ---- */
const grid = document.getElementById("grid");
let ALL = [];
const LAND = /(arsa|tarla|zeytin|arazi|bağ |bahçe vasıflı)/;
function pick(items) {
  const f = grid.dataset.filter || "";
  let out = items;
  if (f === "kiralik") out = out.filter(x => norm(x.tip) === "kiralık");
  if (f === "satilik") out = out.filter(x => norm(x.tip) === "satılık" && !LAND.test(norm(x.baslik)));
  if (f === "arsa") out = out.filter(x => LAND.test(norm(x.baslik + " " + x.aciklama)));
  const reg = grid.dataset.region;
  if (reg) { const keys = reg.split("|").map(norm); out = out.filter(x => keys.some(k => norm(x.konum + " " + x.baslik).includes(k))); }
  return out;
}
function render(filter) {
  let items = pick(ALL);
  if (filter && filter !== "Tümü") items = items.filter(x => norm(x.tip) === norm(filter));
  if (!items.length) {
    grid.innerHTML = `<div class="empty"><p>${esc(grid.dataset.empty || "Bu bölümde şu an listelenen ilanımız yok.")}<br>Güncel ilanlarımızın tamamı sahibinden.com mağazamızda. Aradığınızı WhatsApp'tan yazın, uygun portföyü size gönderelim.</p>
<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><a class="btn btn-red" href="${STORE}" target="_blank" rel="noopener">Mağazaya Git</a><a class="btn btn-wa" href="${wa(PAGE_MSG)}" target="_blank" rel="noopener"><svg><use href="#i-wa"/></svg>WhatsApp'tan Yaz</a></div></div>`;
    return;
  }
  grid.innerHTML = items.map(x => {
    const img = safeUrl(x.foto), link = safeUrl(x.link) || STORE, sale = norm(x.tip) === "satılık";
    const specs = [x.oda, x.m2 ? x.m2 + " m²" : "", x.kat ? x.kat + ". kat" : ""].filter(Boolean);
    const msg = `Merhaba, web sitenizdeki "${x.baslik}" ilanı hakkında bilgi almak istiyorum.${safeUrl(x.link) ? " " + x.link : ""}`;
    return `<article class="card">
<div class="card-img" ${img ? `style="background-image:url('${esc(img)}')"` : ""}>${img ? "" : `<svg class="ph" viewBox="0 0 120 80"><use href="#roof"/></svg>`}<span class="badge ${sale ? "sale" : ""}">${esc(x.tip || "İlan")}</span></div>
<div class="card-body"><div class="price">${fmtPrice(x.fiyat)}${!sale && x.fiyat ? " <small>/ ay</small>" : ""}</div>
<h3>${esc(x.baslik)}</h3>${x.konum ? `<div class="loc"><svg><use href="#i-pin"/></svg>${esc(x.konum)}</div>` : ""}
${specs.length ? `<div class="specs">${specs.map(s => `<span>${esc(s)}</span>`).join("")}</div>` : ""}
<div class="card-actions"><a class="a1" href="${esc(link)}" target="_blank" rel="noopener">İlanı Gör <svg><use href="#i-ext"/></svg></a><a class="a2" href="${wa(msg)}" target="_blank" rel="noopener"><svg><use href="#i-wa"/></svg>Sor</a></div></div></article>`;
  }).join("");
}
document.querySelectorAll(".tab").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  b.classList.add("active"); render(b.dataset.f);
}));
async function load() {
  try {
    const r = await fetch(`https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&headers=1&t=${Date.now()}`);
    const t = await r.text();
    const j = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1));
    const cols = j.table.cols.map(c => norm(c.label));
    const idx = name => cols.findIndex(c => c.startsWith(norm(name)));
    const map = { aktif: idx("aktif"), tip: idx("tip"), baslik: idx("başlık"), fiyat: idx("fiyat"), konum: idx("konum"),
      oda: idx("oda"), m2: idx("m²"), kat: idx("kat"), foto: idx("fotoğraf"), link: idx("sahibinden"), aciklama: idx("açıklama") };
    const cell = (row, i) => i < 0 || !row.c[i] ? "" : (row.c[i].f ?? row.c[i].v ?? "");
    ALL = j.table.rows.map(row => {
      const o = {}; for (const k in map) o[k] = String(cell(row, map[k])).trim();
      if (map.fiyat >= 0 && row.c[map.fiyat] && typeof row.c[map.fiyat].v === "number") o.fiyat = row.c[map.fiyat].v;
      return o;
    }).filter(o => o.baslik && ["evet", "e", "1", "true", "aktif"].includes(norm(o.aktif)));
    const sid = o => Number((String(o.link).match(/(\d{6,})/) || [])[1] || Infinity);
    ALL.sort((a, b) => (sid(b) > sid(a)) - (sid(b) < sid(a)));
  } catch (e) { console.warn("İlanlar yüklenemedi", e); ALL = []; }
  render("Tümü");
}
if (grid) load();

/* ---- Değerleme / talep formu → WhatsApp ---- */
document.querySelectorAll("form.lead").forEach(f => f.addEventListener("submit", e => {
  e.preventDefault();
  const d = new FormData(f), lines = [f.dataset.title || "Web sitesi formu"];
  for (const [k, v] of d.entries()) if (String(v).trim()) lines.push(`${k}: ${String(v).trim()}`);
  conv(CONV_WA);
  window.open(wa(lines.join("\n")), "_blank", "noopener");
  const ok = f.querySelector(".ok"); if (ok) ok.hidden = false;
}));

/* ---- Instagram videoları (görününce yükle) ---- */
(function () {
  const box = document.getElementById("vids"); if (!box) return;
  let done = false;
  const go = () => { if (done) return; done = true; const s = document.createElement("script"); s.async = true; s.src = "https://www.instagram.com/embed.js"; document.body.appendChild(s); };
  if ("IntersectionObserver" in window) new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { go(); o.disconnect(); } }, { rootMargin: "400px" }).observe(box);
  else go();
})();
