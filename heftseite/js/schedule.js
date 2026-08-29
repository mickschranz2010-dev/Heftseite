// schedule.js — Stundenplan-Datenhaltung, Persistenz, Fächerfarben und Rendering.

import { getItem, setItem } from './storage.js';
import { getSession } from './auth.js';
import {
  DAYS, DAY_LABELS, DEFAULT_TIMES, DEFAULT_SUBJECT_COLORS,
  escapeHtml, todayDayCode, nowMinutes, parseTimeRange
} from './utils.js';

let schedule = null;
let editingCell = null; // { day, slot }
let els = {};

function storageKey(){
  return 'schedule:' + getSession().slug;
}

export async function load(){
  const raw = await getItem(storageKey());
  schedule = raw ? JSON.parse(raw) : null;
  if(!schedule){
    schedule = { times: DEFAULT_TIMES.slice(), entries: {}, colors: {} };
  }
  if(!schedule.times || schedule.times.length < 1){
    schedule.times = DEFAULT_TIMES.slice();
  }
  if(!schedule.colors){
    schedule.colors = {};
  }
}

async function save(){
  try{
    await setItem(storageKey(), JSON.stringify(schedule));
  } catch(err){
    // wird in render() über den now-indicator ggf. sichtbar, hier nur geloggt
    console.error('Stundenplan konnte nicht gespeichert werden.', err);
  }
}

export function getColorForSubject(subject){
  const key = subject.trim().toLowerCase();
  if(schedule && schedule.colors && schedule.colors[key]) return schedule.colors[key];
  if(DEFAULT_SUBJECT_COLORS[key]) return DEFAULT_SUBJECT_COLORS[key];
  return '#8899AC';
}

export function getCurrentLesson(){
  const todayCode = todayDayCode();
  if(!todayCode || !schedule) return { todayCode, entry: null, time: null };
  const nowMin = nowMinutes();
  for(let i = 0; i < schedule.times.length; i++){
    const range = parseTimeRange(schedule.times[i]);
    if(range && nowMin >= range.start && nowMin < range.end){
      return { todayCode, entry: schedule.entries[todayCode + '-' + i] || null, time: schedule.times[i] };
    }
  }
  return { todayCode, entry: null, time: null };
}

export function hasSchedule(){
  return !!schedule;
}

function openModal(day, slot){
  editingCell = { day, slot };
  const entry = schedule.entries[day + '-' + slot];
  els.title.textContent = DAY_LABELS[day] + ', ' + (slot+1) + '. Stunde';
  els.subject.value = entry ? entry.subject : '';
  els.color.value = entry ? getColorForSubject(entry.subject) : '#8899AC';
  els.room.value = entry ? (entry.room || '') : '';
  els.teacher.value = entry ? (entry.teacher || '') : '';
  els.delete.style.visibility = entry ? 'visible' : 'hidden';
  els.modal.hidden = false;
  els.subject.focus();
}

function closeModal(){
  els.modal.hidden = true;
  editingCell = null;
}

export function render(){
  if(!els.table) return;
  const slotCount = schedule.times.length;
  const todayCode = todayDayCode();
  const nowMin = nowMinutes();

  if(els.nowIndicator){
    if(todayCode){
      const timeStr = new Date().toLocaleTimeString('de-DE', { hour:'2-digit', minute:'2-digit' });
      els.nowIndicator.innerHTML = 'Heute ist ' + DAY_LABELS[todayCode] + ' — <strong>' + timeStr +
        ' Uhr</strong>. Die aktuelle Stunde ist markiert, vorbei ist ausgegraut.';
    } else {
      els.nowIndicator.textContent = 'Heute ist Wochenende — kein Unterricht.';
    }
  }

  let html = '<thead><tr><th class="slot-header"></th>';
  DAYS.forEach(d => {
    html += `<th class="${d === todayCode ? 'today-col' : ''}">${DAY_LABELS[d]}</th>`;
  });
  html += '</tr></thead><tbody>';

  for(let i = 0; i < slotCount; i++){
    const range = parseTimeRange(schedule.times[i]);
    const isCurrent = !!(todayCode && range && nowMin >= range.start && nowMin < range.end);
    html += `<tr class="${isCurrent ? 'current-row' : ''}">`;
    html += `<td class="slot-header">
        <span class="slot-label">${i+1}.</span>
        <input class="slot-time" data-time-idx="${i}" value="${escapeHtml(schedule.times[i] || '')}" placeholder="Uhrzeit" />
      </td>`;

    DAYS.forEach(day => {
      const key = day + '-' + i;
      const entry = schedule.entries[key];
      const isToday = day === todayCode;
      const isPast = !!(isToday && range && nowMin >= range.end);
      const tdClasses = [isToday ? 'cell-today' : '', isPast ? 'cell-past' : ''].filter(Boolean).join(' ');

      if(entry){
        const color = getColorForSubject(entry.subject);
        html += `<td class="${tdClasses}">
          <button type="button" class="cell-btn" data-day="${day}" data-slot="${i}" style="border-left:4px solid ${color}; background:color-mix(in srgb, ${color} 14%, white);">
            <div class="cell-filled">
              <span class="cell-subject" style="color:${color};">${escapeHtml(entry.subject)}</span>
              ${entry.room ? `<span class="cell-meta">${escapeHtml(entry.room)}</span>` : ''}
              ${entry.teacher ? `<span class="cell-meta">${escapeHtml(entry.teacher)}</span>` : ''}
            </div>
          </button>
        </td>`;
      } else {
        html += `<td class="${tdClasses}">
          <button type="button" class="cell-btn" data-day="${day}" data-slot="${i}">
            <span class="cell-empty-plus">+</span>
          </button>
        </td>`;
      }
    });
    html += '</tr>';
  }
  html += '</tbody>';
  els.table.innerHTML = html;

  els.table.querySelectorAll('.cell-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      openModal(btn.getAttribute('data-day'), parseInt(btn.getAttribute('data-slot'), 10));
    });
  });

  els.table.querySelectorAll('.slot-time').forEach(inp => {
    inp.addEventListener('change', async () => {
      const idx = parseInt(inp.getAttribute('data-time-idx'), 10);
      schedule.times[idx] = inp.value;
      await save();
      render();
      document.dispatchEvent(new CustomEvent('schedule:changed'));
    });
  });
}

export function initScheduleView(){
  els = {
    table: document.getElementById('schedule-table'),
    nowIndicator: document.getElementById('now-indicator'),
    modal: document.getElementById('cell-modal'),
    form: document.getElementById('cell-form'),
    subject: document.getElementById('cell-subject'),
    color: document.getElementById('cell-color'),
    room: document.getElementById('cell-room'),
    teacher: document.getElementById('cell-teacher'),
    delete: document.getElementById('cell-delete'),
    cancel: document.getElementById('cell-cancel'),
    title: document.getElementById('modal-title')
  };

  els.subject.addEventListener('input', () => {
    if(els.subject.value.trim()) els.color.value = getColorForSubject(els.subject.value);
  });

  els.form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if(!editingCell) return;
    const subject = els.subject.value.trim();
    if(!subject) return;
    const key = editingCell.day + '-' + editingCell.slot;
    schedule.entries[key] = {
      subject,
      room: els.room.value.trim(),
      teacher: els.teacher.value.trim()
    };
    schedule.colors[subject.toLowerCase()] = els.color.value;
    await save();
    render();
    closeModal();
    document.dispatchEvent(new CustomEvent('schedule:changed'));
  });

  els.delete.addEventListener('click', async () => {
    if(!editingCell) return;
    delete schedule.entries[editingCell.day + '-' + editingCell.slot];
    await save();
    render();
    closeModal();
    document.dispatchEvent(new CustomEvent('schedule:changed'));
  });

  els.cancel.addEventListener('click', closeModal);
  els.modal.addEventListener('click', (e) => {
    if(e.target === els.modal) closeModal();
  });
}
