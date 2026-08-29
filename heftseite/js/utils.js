// utils.js — geteilte Hilfsfunktionen, die von mehreren Modulen genutzt werden.

export const DAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr'];

export const DAY_LABELS = {
  Mo: 'Montag', Di: 'Dienstag', Mi: 'Mittwoch', Do: 'Donnerstag', Fr: 'Freitag'
};

export const DEFAULT_TIMES = [
  '08:00–08:45', '08:50–09:35', '09:55–10:40', '10:45–11:30',
  '11:50–12:35', '12:40–13:25', '13:30–14:15', '14:20–15:05'
];

export const DEFAULT_SUBJECT_COLORS = {
  'deutsch': '#C6483C', 'mathe': '#3E6FD9', 'mathematik': '#3E6FD9', 'englisch': '#4B8A6F',
  'französisch': '#B0559A', 'spanisch': '#D97706', 'latein': '#8A7B6C', 'biologie': '#5FA052',
  'chemie': '#D9A63E', 'physik': '#7D6FE0', 'geschichte': '#A9762E', 'erdkunde': '#3E9BA8',
  'politik/sowi': '#6B7280', 'religion/ethik': '#9A7BB0', 'sport': '#E0665A', 'kunst': '#D97BB0',
  'musik': '#3EA8A0', 'informatik': '#5B6B82'
};

export function todayDayCode(){
  const map = { 1:'Mo', 2:'Di', 3:'Mi', 4:'Do', 5:'Fr' };
  return map[new Date().getDay()] || null;
}

export function nowMinutes(){
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

export function parseTimeRange(str){
  if(!str) return null;
  const clean = str.replace(/\s/g, '');
  const parts = clean.split(/[–-]/);
  if(parts.length < 2) return null;
  const s = parts[0].split(':').map(Number);
  const e = parts[1].split(':').map(Number);
  if(s.length < 2 || e.length < 2 || s.some(isNaN) || e.some(isNaN)) return null;
  return { start: s[0]*60 + s[1], end: e[0]*60 + e[1] };
}

export function todayISO(){
  const d = new Date();
  d.setHours(0,0,0,0);
  return d.toISOString().slice(0,10);
}

export function daysDiff(dateStr){
  const today = new Date(todayISO() + 'T00:00:00');
  const due = new Date(dateStr + 'T00:00:00');
  return Math.round((due - today) / 86400000);
}

export function urgencyInfo(dateStr){
  const diff = daysDiff(dateStr);
  if (diff < 0) return { key:'overdue', label:'ÜBERFÄLLIG', cls:'overdue' };
  if (diff === 0) return { key:'today', label:'HEUTE', cls:'today' };
  if (diff === 1) return { key:'tomorrow', label:'MORGEN', cls:'tomorrow' };
  if (diff <= 7) return { key:'week', label:'DIESE WOCHE', cls:'week' };
  return { key:'later', label:'SPÄTER', cls:'later' };
}

export function formatDate(dateStr){
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('de-DE', { weekday:'short', day:'2-digit', month:'2-digit' });
}

export function escapeHtml(str){
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

export function slugify(name){
  return name.trim().toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/['"/\\]/g, '')
    .slice(0, 60);
}

// ---------- Passwort-Hashing (Web Crypto API, clientseitig) ----------
export async function sha256Hex(str){
  const enc = new TextEncoder().encode(str);
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');
}

export function randomSaltHex(){
  const arr = new Uint8Array(16);
  crypto.getRandomValues(arr);
  return Array.from(arr).map(b => b.toString(16).padStart(2,'0')).join('');
}

export async function hashPassword(password, saltHex){
  return sha256Hex(saltHex + ':' + password);
}
