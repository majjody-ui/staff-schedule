const EMPLOYEES = [
  { id: "60922", name: "ماجد كردي" },
  { id: "63626", name: "عدنان المحمادي" },
  { id: "87162", name: "وليد المحمادي" },
  { id: "100293", name: "مهنا السرواني" },
  { id: "110332", name: "عبدالمحسن شافعي" }
];

const STORAGE_RECORDS_KEY = "se_staff_schedule_records_v1";
const STORAGE_LOG_KEY = "se_staff_schedule_log_v1";
const MAJID_WA_PHONE = ""; // مثال: 9665XXXXXXXX لتفعيل رابط واتساب المباشر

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

function toIsoDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

let records = loadJson(STORAGE_RECORDS_KEY, []);
let logs = loadJson(STORAGE_LOG_KEY, []);

function populateEmployees() {
  for (const emp of EMPLOYEES) {
    const opt = document.createElement("option");
    opt.value = emp.id;
    opt.textContent = `${emp.name} (${emp.id})`;
    els.name.appendChild(opt);
  }
}

function addLog(text) {
  const stamp = new Date().toLocaleString("ar-SA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
  logs.unshift({ id: crypto.randomUUID(), text: `${stamp} — ${text}` });
  logs = logs.slice(0, 200);
  saveJson(STORAGE_LOG_KEY, logs);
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
  els.range.textContent = `من ${firstIso} إلى ${lastIso}`;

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

window.startEdit = function(id) {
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

window.removeRecord = function(id) {
  const rec = records.find((r) => r.id === id);
  if (!rec) return;
  records = records.filter((r) => r.id !== id);
  saveJson(STORAGE_RECORDS_KEY, records);
  const emp = EMPLOYEES.find((e) => e.id === rec.empId);
  addLog(`حذف سجل ${emp ? emp.name : rec.empId} (${rec.from} → ${rec.to})`);
  updateWaLink(rec, "حذف سجل");
  els.msg.textContent = "تم حذف السجل وتحديث الجدول.";
  render();
};

els.add.addEventListener("click", () => {
  const rec = {
    id: editingId || crypto.randomUUID(),
    empId: els.name.value,
    type: els.type.value,
    from: els.from.value,
    to: els.to.value
  };

  if (editingId) {
    records = records.map((r) => (r.id === editingId ? rec : r));
    addLog(`تعديل سجل ${rec.empId} (${rec.from} → ${rec.to})`);
    updateWaLink(rec, "تعديل سجل");
    els.msg.textContent = "تم تحديث السجل بنجاح.";
  } else {
    records.unshift(rec);
    addLog(`إضافة سجل ${rec.empId} (${rec.from} → ${rec.to})`);
    updateWaLink(rec, "إضافة سجل");
    els.msg.textContent = "تم تسجيل البيانات بنجاح.";
  }

  saveJson(STORAGE_RECORDS_KEY, records);
  resetForm();
  render();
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
  const headers = ["الاسم", "الرقم الوظيفي", "النوع", "من", "إلى"];
  const rows = records.map((r) => {
    const emp = EMPLOYEES.find((e) => e.id === r.empId);
    return [emp ? emp.name : r.empId, r.empId, r.type === "v" ? "إجازة" : "دورة", r.from, r.to];
  });
  const csv = "\uFEFF" + [headers, ...rows].map((row) => row.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(",")).join("\n");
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
els.msg.textContent = "تم تحميل الجدول بنجاح.";
render();
