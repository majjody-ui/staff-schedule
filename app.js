const EMPLOYEES = [
  { id: "60922", name: "ماجد كردي" },
  { id: "63626", name: "عدنان المحمادي" },
  { id: "87162", name: "وليد المحمادي" },
  { id: "100293", name: "مهنا السرواني" },
  { id: "110332", name: "عبدالمحسن شافعي" }
];

const SUPABASE_URL = "https://zrukjsnvkwedxiatzucs.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_9unUV-mSCnA6Iigi404c0Q_AJCB658m";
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

function headers() {
  return {
    apikey: SUPABASE_ANON_KEY,
    "Content-Type": "application/json",
    Prefer: "return=representation"
  };
}

async function sbFetch(path, options = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: { ...headers(), ...(options.headers || {}) }
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || `HTTP ${res.status}`);
  }
  const text = await res.text();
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
    text: l.message
  }));

  els.msg.textContent = "تم تحديث الجدول بنجاح (مرتبط بقاعدة البيانات المشتركة).";
  render();
}

async function writeLog(text) {
  const stamp = new Date().toLocaleString("ar-SA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
  const entry = { id: crypto.randomUUID(), message: `${stamp} — ${text}` };
  await sbFetch("schedule_logs", {
    method: "POST",
    body: JSON.stringify(entry)
  });
}

function getPeriodDays() {
  const days = [];
  if (mode === "wk") {
    const start = new Date(anchorDate);
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      days.push(d);
    }
  } else {
    const y = anchorDate.getFullYear();
    const m = anchorDate.getMonth();
    const count = new Date(y, m + 1, 0).getDate();
    for (let day = 1; day <= count; day++) {
      days.push(new Date(y, m, day));
    }
  }
  return days;
}

function validateForm() {
  const ok = Boolean(els.name.value && els.from.value && els.to.value && els.to.value >= els.from.value);
  els.add.disabled = !ok;
}

function resetForm() {
  editingId = null;
  els.name.value = "";
  els.type.value = "v";
  els.from.value = "";
  els.to.value = "";
  els.add.textContent = "تسجيل";
  els.cancel.hidden = true;
  validateForm();
}

function updateWaLink(rec, actionLabel) {
  const emp = EMPLOYEES.find((e) => e.id === rec.empId);
  const typeLabel = rec.type === "v" ? "إجازة" : "دورة";
  const text = `${actionLabel}: ${emp ? emp.name : rec.empId} (${rec.empId}) | ${typeLabel} | من ${rec.from} إلى ${rec.to}`;
  const base = MAJID_WA_PHONE ? `https://wa.me/${MAJID_WA_PHONE}` : "https://wa.me/";
  els.wa.href = `${base}?text=${encodeURIComponent(text)}`;
  els.wa.hidden = false;
}

function render() {
  const days = getPeriodDays();
  const firstIso = toIsoDate(days[0]);
  const lastIso = toIsoDate(days[days.length - 1]);
  els.range.textContent = `${firstIso}  →  ${lastIso}`;

  const dayNames = ["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"];
  let thead = `<tr><th>الموظف</th><th>الرقم الوظيفي</th>`;
  for (const d of days) {
    thead += `<th>${dayNames[d.getDay()]}<br>${d.getDate()}</th>`;
  }
  thead += `</tr>`;

  const absentCounts = new Array(days.length).fill(0);
  let tbody = "";

  for (const emp of EMPLOYEES) {
    tbody += `<tr><td>${emp.name}</td><td>${emp.id}</td>`;
    days.forEach((d, idx) => {
      const iso = toIsoDate(d);
      const match = records.find((r) => r.empId === emp.id && iso >= r.from && iso <= r.to);
      if (match) {
        absentCounts[idx]++;
        const code = match.type === "v" ? "إ" : "د";
        tbody += `<td class="${match.type}">${code}</td>`;
      } else {
        tbody += `<td></td>`;
      }
    });
    tbody += `</tr>`;
  }

  let tfoot = `<tr><td colspan="2">عدد الغائبين</td>`;
  for (const c of absentCounts) {
    tfoot += `<td>${c}</td>`;
  }
  tfoot += `</tr>`;

  els.grid.innerHTML = `<thead>${thead}</thead><tbody>${tbody}</tbody><tfoot>${tfoot}</tfoot>`;

  const periodRecords = records.filter((r) => r.from <= lastIso && r.to >= firstIso);
  if (!periodRecords.length) {
    els.list.innerHTML = `<li>لا توجد سجلات في هذه الفترة.</li>`;
  } else {
    els.list.innerHTML = periodRecords.map((r) => {
      const emp = EMPLOYEES.find((e) => e.id === r.empId);
      const typeLabel = r.type === "v" ? "إجازة" : "دورة";
      return `
        <li>
          <span><strong>${emp ? emp.name : r.empId}</strong> (${r.empId}) — ${typeLabel} (${r.from} → ${r.to})</span>
          <div class="item-actions">
            <button type="button" class="btn-sm" onclick="startEdit('${r.id}')">تعديل</button>
            <button type="button" class="btn-sm btn-del" onclick="removeRecord('${r.id}')">حذف</button>
          </div>
        </li>
      `;
    }).join("");
  }

  if (!logs.length) {
    els.log.innerHTML = `<li>لا توجد تعديلات أو عمليات حذف مسجلة.</li>`;
  } else {
    els.log.innerHTML = logs.map((l) => `<li>${l.text}</li>`).join("");
  }
}

window.startEdit = function (id) {
  const rec = records.find((r) => r.id === id);
  if (!rec) return;
  editingId = id;
  els.name.value = rec.empId;
  els.type.value = rec.type;
  els.from.value = rec.from;
  els.to.value = rec.to;
  els.add.textContent = "حفظ التعديل";
  els.cancel.hidden = false;
  validateForm();
};

window.removeRecord = async function (id) {
  const rec = records.find((r) => r.id === id);
  if (!rec) return;
  try {
    els.add.disabled = true;
    await sbFetch(`schedule_records?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
    const emp = EMPLOYEES.find((e) => e.id === rec.empId);
    await writeLog(`حذف سجل ${emp ? emp.name : rec.empId} (${rec.from} → ${rec.to})`);
    updateWaLink(rec, "حذف سجل");
    await loadCloudData();
  } catch (e) {
    els.msg.textContent = `تعذر حذف السجل: ${e.message}`;
  } finally {
    validateForm();
  }
};

els.add.addEventListener("click", async () => {
  const rec = {
    id: editingId || crypto.randomUUID(),
    emp_id: els.name.value,
    type: els.type.value,
    from_date: els.from.value,
    to_date: els.to.value
  };

  try {
    els.add.disabled = true;
    if (editingId) {
      await sbFetch(`schedule_records?id=eq.${encodeURIComponent(editingId)}`, {
        method: "PATCH",
        body: JSON.stringify({
          emp_id: rec.emp_id,
          type: rec.type,
          from_date: rec.from_date,
          to_date: rec.to_date
        })
      });
      await writeLog(`تعديل سجل ${rec.emp_id} (${rec.from_date} → ${rec.to_date})`);
      updateWaLink({ empId: rec.emp_id, type: rec.type, from: rec.from_date, to: rec.to_date }, "تعديل سجل");
    } else {
      await sbFetch("schedule_records", {
        method: "POST",
        body: JSON.stringify(rec)
      });
      await writeLog(`إضافة سجل ${rec.emp_id} (${rec.from_date} → ${rec.to_date})`);
      updateWaLink({ empId: rec.emp_id, type: rec.type, from: rec.from_date, to: rec.to_date }, "إضافة سجل");
    }

    resetForm();
    await loadCloudData();
  } catch (e) {
    els.msg.textContent = `تعذر حفظ السجل: ${e.message}`;
    validateForm();
  }
});

els.cancel.addEventListener("click", resetForm);
els.name.addEventListener("change", validateForm);
els.from.addEventListener("change", validateForm);
els.to.addEventListener("change", validateForm);

els.wk.addEventListener("click", () => {
  mode = "wk";
  els.wk.classList.add("on");
  els.mo.classList.remove("on");
  render();
});

els.mo.addEventListener("click", () => {
  mode = "mo";
  els.mo.classList.add("on");
  els.wk.classList.remove("on");
  render();
});

els.prev.addEventListener("click", () => {
  if (mode === "wk") anchorDate.setDate(anchorDate.getDate() - 7);
  else anchorDate.setMonth(anchorDate.getMonth() - 1);
  render();
});

els.next.addEventListener("click", () => {
  if (mode === "wk") anchorDate.setDate(anchorDate.getDate() + 7);
  else anchorDate.setMonth(anchorDate.getMonth() + 1);
  render();
});

els.exportCsv.addEventListener("click", () => {
  const headersCsv = ["الاسم", "الرقم الوظيفي", "النوع", "من", "إلى"];
  const rows = records.map((r) => {
    const emp = EMPLOYEES.find((e) => e.id === r.empId);
    return [emp ? emp.name : r.empId, r.empId, r.type === "v" ? "إجازة" : "دورة", r.from, r.to];
  });
  const csv = "\uFEFF" + [headersCsv, ...rows].map((row) => row.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "staff-schedule.csv";
  a.click();
  URL.revokeObjectURL(url);
});

populateEmployees();
validateForm();
loadCloudData().catch((e) => {
  els.msg.textContent = `تحقق من المفتاح العام أو الجداول: ${e.message}`;
  render();
});
