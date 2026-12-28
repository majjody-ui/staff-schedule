const EMPLOYEES = [
  { id: "60922", name: "ماجد كردي" },
  { id: "63626", name: "عدنان المحمادي" },
  { id: "87162", name: "وليد المحمادي" },
  { id: "100293", name: "مهنا السرواني" },
  { id: "110332", name: "عبدالمحسن شافعي" }
];

const SUPABASE_URL = "https://zrukjsnvkwedxiatzucs.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpydWtqc252a3dlZHhpYXR6dWNzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg0Nzk5MzgsImV4cCI6MjExNDA1NTkzOH0.ci1qr0C7m2h95e9cSAlTnv4X1cSOOORmnuVssK0frzY";
const MAJID_WA_PHONE = ""; // مثال: 9665XXXXXXXX

const els = {
  name: document.getElementById("name"),
  type: document.getElementById("type"),
  from: document.getElementById("from"),
  to: document.getElementById("to"),
  add: document.getElementById("add"),
  cancel: document.getElementById("cancel"),
  exportCsv: document.getElementById("exportCsv"),
  wa: document.getElementById("wa"),
  msg: document.getElementById("msg"),
  wk: document.getElementById("wk"),
  mo: document.getElementById("mo"),
  prev: document.getElementById("prev"),
  next: document.getElementById("next"),
  range: document.getElementById("range"),
  grid: document.getElementById("grid"),
  list: document.getElementById("list"),
  log: document.getElementById("log")
};

let mode = "wk";
let anchorDate = new Date("2026-12-27T00:00:00");
let editingId = null;
let records = [];
let logs = [];
let authStyle = null; // "jwt" | "apikey_only"

function buildHeaders(style) {
  const key = SUPABASE_ANON_KEY.trim();
  const base = {
    apikey: key,
    "Content-Type": "application/json",
    Prefer: "return=representation"
  };
  if (style === "jwt") {
    base.Authorization = `Bearer ${key}`;
  }
  return base;
}

function detectAuthStyle() {
  if (authStyle) return authStyle;
  return SUPABASE_ANON_KEY.trim().startsWith("eyJ") ? "jwt" : "apikey_only";
}

async function sbFetch(path, options = {}) {
  const key = SUPABASE_ANON_KEY.trim();
  if (!key || key.includes("الصق_المفتاح_هنا")) {
    throw new Error("لم يتم وضع مفتاح Supabase داخل SUPABASE_ANON_KEY في app.js.");
  }

  const primaryStyle = detectAuthStyle();
  const fallbackStyle = primaryStyle === "jwt" ? "apikey_only" : "jwt";

  const doRequest = async (style) => {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      ...options,
      headers: { ...buildHeaders(style), ...(options.headers || {}) }
    });
    const text = await res.text();
    return { res, text };
  };

  let { res, text } = await doRequest(primaryStyle);

  if (!res.ok && (res.status === 401 || res.status === 403) && !authStyle) {
    const retry = await doRequest(fallbackStyle);
    if (retry.res.ok) {
      authStyle = fallbackStyle;
      res = retry.res;
      text = retry.text;
    }
  } else if (res.ok && !authStyle) {
    authStyle = primaryStyle;
  }

  if (!res.ok) {
    throw new Error(text || `HTTP ${res.status}`);
  }

  return text ? JSON.parse(text) : null;
}

function toIsoDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function populateEmployees() {
  for (const emp of EMPLOYEES) {
    const opt = document.createElement("option");
    opt.value = emp.id;
    opt.textContent = `${emp.name} (${emp.id})`;
    els.name.appendChild(opt);
  }
}

async function loadCloudData() {
  els.msg.textContent = "جارٍ مزامنة الجدول من السحابة…";
  const [recs, logRows] = await Promise.all([
    sbFetch("schedule_records?select=*&order=created_at.desc"),
    sbFetch("schedule_logs?select=*&order=created_at.desc&limit=100")
  ]);

  records = (recs || []).map((r) => ({
    id: r.id,
    empId: r.emp_id,
    type: r.type,
    from: r.from_date,
    to: r.to_date
  }));

  logs = (logRows || []).map((l) => ({
    id: l.id,
