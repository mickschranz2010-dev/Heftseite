// homework.js — Hausaufgaben-Datenhaltung, Persistenz und Rendering.

import { getItem, setItem } from './storage.js';
import { getSession } from './auth.js';
import { todayISO, formatDate, escapeHtml, urgencyInfo } from './utils.js';

let homework = [];

function storageKey(){
  return 'homework:' + getSession().slug;
}

export async function load(){
  const raw = await getItem(storageKey());
  homework = raw ? JSON.parse(raw) : [];
}

async function save(){
  await setItem(storageKey(), JSON.stringify(homework));
}

export function getOpenHomework(){
  return homework.filter(h => !h.done);
}

export async function addHomework(subject, task, dueDate, note){
  homework.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2,7),
    subject, task, dueDate, note,
    done:false,
    createdAt: todayISO()
  });
  await save();
}

export async function toggleDone(id){
  const item = homework.find(h => h.id === id);
  if(item){ item.done = !item.done; await save(); }
}

export async function deleteHomework(id){
  homework = homework.filter(h => h.id !== id);
  await save();
}

export function renderItem(h){
  const urg = urgencyInfo(h.dueDate);
  const stampHtml = h.done
    ? `<div class="stamp" style="color:var(--accent-green);">✓ erledigt</div>`
    : `<div class="stamp ${urg.cls}">${urg.label}</div>`;
  return `
    <div class="hw-item ${h.done ? 'done' : ''}">
      <button class="hw-check" data-check="${h.id}" aria-label="Als erledigt markieren">${h.done ? '✓' : ''}</button>
      <div class="hw-body">
        <div class="hw-top-row"><span class="subject-tag">${escapeHtml(h.subject)}</span></div>
        <div class="hw-task">${escapeHtml(h.task)}</div>
        ${h.note ? `<div class="hw-note">${escapeHtml(h.note)}</div>` : ''}
        <div class="hw-due">fällig: ${formatDate(h.dueDate)}</div>
      </div>
      ${stampHtml}
      <button class="del-btn" data-del="${h.id}" aria-label="Hausaufgabe löschen">×</button>
    </div>`;
}

function bindListEvents(root){
  root.querySelectorAll('[data-check]').forEach(el => {
    el.addEventListener('click', async () => {
      await toggleDone(el.getAttribute('data-check'));
      document.dispatchEvent(new CustomEvent('homework:changed'));
    });
  });
  root.querySelectorAll('[data-del]').forEach(el => {
    el.addEventListener('click', async () => {
      await deleteHomework(el.getAttribute('data-del'));
      document.dispatchEvent(new CustomEvent('homework:changed'));
    });
  });
}

export function render(){
  const listEl = document.getElementById('hw-list');
  if(!listEl) return;

  const open = homework.filter(h => !h.done).sort((a,b) => a.dueDate.localeCompare(b.dueDate));
  const done = homework.filter(h => h.done).sort((a,b) => b.dueDate.localeCompare(a.dueDate));

  if(homework.length === 0){
    listEl.innerHTML = `
      <div class="empty-state">
        <div class="big">Leere Seite!</div>
        <div>Noch keine Hausaufgaben eingetragen. Trag oben deine erste ein.</div>
      </div>`;
    return;
  }

  const groups = { overdue: [], today: [], tomorrow: [], week: [], later: [] };
  open.forEach(h => { groups[urgencyInfo(h.dueDate).key].push(h); });

  const groupTitles = {
    overdue: 'Überfällig', today: 'Heute fällig', tomorrow: 'Morgen fällig',
    week: 'Diese Woche', later: 'Später'
  };

  let html = '';
  ['overdue','today','tomorrow','week','later'].forEach(key => {
    if(groups[key].length === 0) return;
    html += `<div class="group">
      <div class="group-title">${groupTitles[key]} <span class="count">${groups[key].length}</span></div>
      ${groups[key].map(renderItem).join('')}
    </div>`;
  });

  if(done.length){
    html += `<div class="group">
      <div class="group-title">Erledigt <span class="count">${done.length}</span></div>
      ${done.map(renderItem).join('')}
    </div>`;
  }

  listEl.innerHTML = html;
  bindListEvents(listEl);
}

export function initHomeworkForm(){
  const hwForm = document.getElementById('hw-form');
  const subjectSelect = document.getElementById('subject-select');
  const customSubjectField = document.getElementById('custom-subject-field');
  const customSubjectInput = document.getElementById('custom-subject-input');
  const dueDateInput = document.getElementById('due-date-input');
  const taskInput = document.getElementById('task-input');
  const noteInput = document.getElementById('note-input');

  subjectSelect.addEventListener('change', () => {
    customSubjectField.style.display = subjectSelect.value === '__custom' ? 'flex' : 'none';
  });

  hwForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const subject = subjectSelect.value === '__custom'
      ? (customSubjectInput.value.trim() || 'Sonstiges')
      : subjectSelect.value;
    const task = taskInput.value.trim();
    const dueDate = dueDateInput.value;
    const note = noteInput.value.trim();
    if(!task || !dueDate) return;

    await addHomework(subject, task, dueDate, note);
    document.dispatchEvent(new CustomEvent('homework:changed'));

    taskInput.value = '';
    noteInput.value = '';
    customSubjectInput.value = '';
    subjectSelect.value = 'Deutsch';
    customSubjectField.style.display = 'none';
    dueDateInput.value = todayISO();
    taskInput.focus();
  });
}
