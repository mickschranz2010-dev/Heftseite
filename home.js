// home.js — Dashboard: aktuelle Stunde + anstehende Hausaufgaben.

import { getColorForSubject, getCurrentLesson, hasSchedule } from './schedule.js';
import { getOpenHomework, renderItem, toggleDone, deleteHomework } from './homework.js';
import { urgencyInfo, escapeHtml } from './utils.js';

export function renderHome(){
  const homeContent = document.getElementById('home-content');
  if(!homeContent) return;

  // --- aktuelle Stunde ---
  let lessonHtml;
  const { todayCode, entry, time } = getCurrentLesson();

  if(!todayCode){
    lessonHtml = `<div class="home-lesson-empty">Heute ist Wochenende — keine Schule.</div>`;
  } else if(!hasSchedule()){
    lessonHtml = `<div class="home-lesson-empty">Noch kein Stundenplan eingetragen.</div>`;
  } else if(entry){
    const color = getColorForSubject(entry.subject);
    lessonHtml = `<div class="home-lesson-card" style="border-left:6px solid ${color};">
      <div class="home-lesson-label">Läuft gerade · ${escapeHtml(time || '')}</div>
      <div class="home-lesson-subject" style="color:${color};">${escapeHtml(entry.subject)}</div>
      ${(entry.room || entry.teacher) ? `<div class="home-lesson-meta">${[entry.room, entry.teacher].filter(Boolean).map(escapeHtml).join(' · ')}</div>` : ''}
    </div>`;
  } else {
    lessonHtml = `<div class="home-lesson-empty">Gerade keine Stunde.</div>`;
  }

  // --- anstehende Hausaufgaben ---
  const open = getOpenHomework();
  const counts = { overdue:0, today:0, tomorrow:0 };
  open.forEach(h => {
    const k = urgencyInfo(h.dueDate).key;
    if(counts[k] !== undefined) counts[k]++;
  });

  let badgesHtml = '<div class="home-badges">';
  if(counts.overdue) badgesHtml += `<span class="home-badge overdue">${counts.overdue} überfällig</span>`;
  if(counts.today) badgesHtml += `<span class="home-badge today">${counts.today} heute fällig</span>`;
  if(counts.tomorrow) badgesHtml += `<span class="home-badge tomorrow">${counts.tomorrow} morgen fällig</span>`;
  if(!counts.overdue && !counts.today && !counts.tomorrow) badgesHtml += `<span class="home-badge ok">Nichts Dringendes</span>`;
  badgesHtml += '</div>';

  const upcoming = open.slice().sort((a,b) => a.dueDate.localeCompare(b.dueDate)).slice(0,5);
  let listHtml;
  if(upcoming.length === 0){
    listHtml = `<div class="empty-state" style="padding:24px 12px;">
      <div class="big">Alles erledigt!</div>
      <div>Keine offenen Hausaufgaben.</div>
    </div>`;
  } else {
    listHtml = upcoming.map(renderItem).join('');
  }

  homeContent.innerHTML = `
    <div class="home-section">
      <div class="group-title">Aktuelle Stunde</div>
      ${lessonHtml}
    </div>
    <div class="home-section">
      <div class="group-title">Anstehende Hausaufgaben</div>
      ${badgesHtml}
      ${listHtml}
    </div>
  `;

  homeContent.querySelectorAll('[data-check]').forEach(el => {
    el.addEventListener('click', async () => {
      await toggleDone(el.getAttribute('data-check'));
      document.dispatchEvent(new CustomEvent('homework:changed'));
    });
  });
  homeContent.querySelectorAll('[data-del]').forEach(el => {
    el.addEventListener('click', async () => {
      await deleteHomework(el.getAttribute('data-del'));
      document.dispatchEvent(new CustomEvent('homework:changed'));
    });
  });
}
