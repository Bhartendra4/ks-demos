// KS Suite shared helpers (no external libraries, data stays on the owner's phone).
"use strict";
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const money = (n, cur = "INR") => cur === "INR" ? "₹" + Math.round(+n || 0).toLocaleString("en-IN")
  : new Intl.NumberFormat("en", {style: "currency", currency: cur, maximumFractionDigits: 0}).format(+n || 0);
function toast(t){ const e = $("#toast"); if (!e) return; e.textContent = t; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove("on"), 2400); }
function iso(d){ return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function parseIso(s){ const [y, m, d] = String(s).split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1); }
function today(){ return iso(new Date()); }
function daysFrom(s){ return Math.round((parseIso(s) - parseIso(today())) / 86400000); }
function nice(s){ return s ? parseIso(s).toLocaleDateString("en-IN", {day: "numeric", month: "short"}) : ""; }
function parseDate(s){
  s = String(s || "").trim(); if (!s) return "";
  let m = s.match(/^(\d{1,2})[\/\-. ](\d{1,2})[\/\-. ](\d{2,4})$/);
  if (m){ let y = +m[3]; if (y < 100) y += 2000; return iso(new Date(y, +m[2] - 1, +m[1])); }
  m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/); if (m) return iso(new Date(+m[1], +m[2] - 1, +m[3]));
  m = s.match(/^(\d{1,2})[- ]([A-Za-z]{3})[a-z]*[- ,]+(\d{2,4})$/);           // 5-Jan-2027 (Tally style)
  if (m){ const mon = "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(m[2].toLowerCase()) / 3; let y = +m[3]; if (y < 100) y += 2000; if (mon >= 0) return iso(new Date(y, mon, +m[1])); }
  return "";
}
function phone(p, cc = "91"){ let s = String(p || "").replace(/\D/g, ""); if (s.length === 11 && s[0] === "0") s = s.slice(1); if (s.length === 10) s = cc + s; return s; }
function openWA(num, text){ window.open("https://wa.me/" + (num ? phone(num) : "") + "?text=" + encodeURIComponent(text), "_blank"); }
function fill(t, v){ return t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? ""); }
const isLocal = () => location.protocol === "file:" || /^(localhost|127\.|\[::1\])/.test(location.hostname);
function store(key, blank){
  return {
    load(){ try { const d = JSON.parse(localStorage.getItem(key)); if (d) return Object.assign(structuredClone(blank), d); } catch (e) {} return structuredClone(blank); },
    save(d){ localStorage.setItem(key, JSON.stringify(d)); }
  };
}
function showSheet(html){ $("#pane").innerHTML = html; $("#sheet").classList.add("on"); }
function closeSheet(){ $("#sheet").classList.remove("on"); }
addEventListener("keydown", e => { if (e.key === "Escape") closeSheet(); });
function download(name, text, type = "application/json"){
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], {type})); a.download = name; a.click();
}
function validUpi(u){ return /^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(String(u || "").trim()); }
function payUrl(base, {upi, payee, amount, note, biz}){
  const p = new URLSearchParams({pa: upi, pn: (payee || biz || "").slice(0, 40), am: String(Math.round(amount || 0)), tn: (note || "").slice(0, 40), b: (biz || "").slice(0, 40)});
  return base + "?" + p.toString();
}
