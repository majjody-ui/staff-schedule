:root {
  --bg-dark: #061426;
  --bg-mid: #0b2442;
  --surface: rgba(13, 34, 61, 0.94);
  --surface-card: #102a49;
  --border: rgba(255, 255, 255, 0.14);
  --accent: #f5b700;
  --accent-hover: #ffc926;
  --accent-soft: rgba(245, 183, 0, 0.18);
  --cyan: #22d3ee;
  --v-bg: rgba(56, 189, 248, 0.22);
  --v-color: #7dd3fc;
  --c-bg: rgba(245, 183, 0, 0.24);
  --c-color: #fde047;
  --text: #f8fafc;
  --muted: #a6bad0;
  --wa: #137a4b;
  --danger: #ef4444;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: "Segoe UI", Tahoma, Arial, sans-serif;
  color: var(--text);
  min-height: 100vh;
  background:
    radial-gradient(circle at 88% 8%, rgba(245, 183, 0, 0.16), transparent 34%),
    radial-gradient(circle at 12% 90%, rgba(34, 211, 238, 0.14), transparent 38%),
    linear-gradient(155deg, var(--bg-dark) 0%, var(--bg-mid) 55%, #07192e 100%);
  padding: 20px 14px 44px;
}

main {
  max-width: 1140px;
  margin: 0 auto;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  padding: 22px;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.35);
}

header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding-bottom: 18px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--border);
}

header img {
  height: 54px;
  width: auto;
  object-fit: contain;
  background: #ffffff;
  padding: 6px 10px;
  border-radius: 12px;
}

header h1 {
  font-size: clamp(1.2rem, 2.5vw, 1.6rem);
  font-weight: 800;
}

.subtitle {
  color: var(--muted);
  font-size: 0.9rem;
  margin-top: 2px;
}

.form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 14px;
  background: var(--surface-card);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 14px;
}

.form label,
.form .date {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.9rem;
  color: var(--muted);
  font-weight: 600;
}

select,
input[type="date"] {
  width: 100%;
  background: rgba(6, 20, 38, 0.8);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 0.94rem;
  outline: none;
}

select:focus,
input[type="date"]:focus {
  border-color: var(--accent);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

button {
  cursor: pointer;
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 10px 16px;
  font-size: 0.92rem;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.08);
  color: var(--text);
}

button:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.16);
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

#add {
  background: linear-gradient(135deg, var(--accent), #ff9f1c);
  color: #061426;
  border: none;
  min-width: 120px;
}

#cancel {
  background: rgba(239, 68, 68, 0.2);
  color: #fecaca;
  border-color: rgba(239, 68, 68, 0.45);
}

#wa {
  display: block;
  width: 100%;
  margin-top: 6px;
  padding: 12px;
  border-radius: 10px;
  background: var(--wa);
  color: #fff;
  text-align: center;
  font-weight: 700;
  text-decoration: none;
}

#msg {
  margin: 14px 0;
  padding: 10px 14px;
  border-radius: 10px;
  background: rgba(34, 211, 238, 0.12);
  border: 1px solid rgba(34, 211, 238, 0.28);
  color: #cffafe;
  font-size: 0.9rem;
}

.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.bar button.on {
  background: var(--accent-soft);
  color: var(--accent);
  border-color: var(--accent);
}

#range {
  margin-right: auto;
  color: #e2e8f0;
  font-size: 0.95rem;
}

.key span {
  display: inline-block;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 700;
}

.key .v,
td.v {
  background: var(--v-bg);
  color: var(--v-color);
  border: 1px solid rgba(56, 189, 248, 0.35);
}

.key .c,
td.c {
  background: var(--c-bg);
  color: var(--c-color);
  border: 1px solid rgba(245, 183, 0, 0.38);
}

.scroll {
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: 14px;
  margin-bottom: 20px;
  background: rgba(6, 20, 38, 0.58);
}

#grid {
  width: 100%;
  border-collapse: collapse;
  min-width: 760px;
}

#grid th,
#grid td {
  padding: 10px 8px;
  border-bottom: 1px solid var(--border);
  border-left: 1px solid rgba(255, 255, 255, 0.06);
  text-align: center;
  font-size: 0.86rem;
}

#grid th {
  background: #102a49;
  font-weight: 700;
}

#grid th:first-child,
#grid td:first-child {
  text-align: right;
  font-weight: 700;
  min-width: 150px;
  background: rgba(16, 42, 73, 0.78);
}

#grid tfoot td {
  background: rgba(16, 42, 73, 0.9);
  font-weight: 700;
  color: var(--accent);
}

h2 {
  margin: 18px 0 10px;
  font-size: 1rem;
  color: var(--accent);
}

#list,
#log {
  list-style: none;
  display: grid;
  gap: 8px;
}

#list li,
#log li {
  background: var(--surface-card);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 0.9rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.item-actions {
  display: flex;
  gap: 6px;
}

.btn-sm {
  padding: 5px 10px;
  font-size: 0.8rem;
  border-radius: 8px;
}

.btn-del {
  background: rgba(239, 68, 68, 0.18);
  color: #fecaca;
  border-color: rgba(239, 68, 68, 0.4);
}

#log {
  max-height: 320px;
  overflow: auto;
  font-size: 0.84rem;
}

#log li {
  color: var(--muted);
}
