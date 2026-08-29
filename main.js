// main.js — Einstiegspunkt der App: Login/Registrierung, Navigation, Start.

import * as auth from './auth.js';
import * as homework from './homework.js';
import * as schedule from './schedule.js';
import { renderHome } from './home.js';
import { todayISO } from './utils.js';

// ---------- DOM-Referenzen ----------
const loginScreen = document.getElementById('login-screen');
const mainScreen = document.getElementById('main-screen');
const authTabs = document.querySelectorAll('.auth-tab');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const authError = document.getElementById('auth-error');
const userBadge = document.getElementById('user-badge');
const logoutBtn = document.getElementById('logout-btn');
const tabBtns = document.querySelectorAll('.tab-btn');
const viewHome = document.getElementById('view-home');
const viewHomework = document.getElementById('view-homework');
const viewSchedule = document.getElementById('view-schedule');

function showAuthError(msg){
  authError.textContent = msg;
  authError.hidden = false;
}
function clearAuthError(){
  authError.hidden = true;
}

// ---------- Auth-Tabs (Einloggen / Registrieren) ----------
authTabs.forEach(btn => {
  btn.addEventListener('click', () => {
    authTabs.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const which = btn.dataset.auth;
    loginForm.hidden = which !== 'login';
    registerForm.hidden = which !== 'register';
    clearAuthError();
  });
});

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearAuthError();
  const name = document.getElementById('register-username').value;
  const pw = document.getElementById('register-password').value;
  const pw2 = document.getElementById('register-password2').value;
  try{
    const session = await auth.register(name, pw, pw2);
    await enterApp(session.username);
  } catch(err){
    showAuthError(err.message);
  }
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearAuthError();
  const name = document.getElementById('login-username').value;
  const pw = document.getElementById('login-password').value;
  try{
    const session = await auth.login(name, pw);
    await enterApp(session.username);
  } catch(err){
    showAuthError(err.message);
  }
});

logoutBtn.addEventListener('click', () => {
  auth.logout();
  mainScreen.hidden = true;
  loginScreen.hidden = false;

  document.getElementById('login-username').value = '';
  document.getElementById('login-password').value = '';
  document.getElementById('register-username').value = '';
  document.getElementById('register-password').value = '';
  document.getElementById('register-password2').value = '';
  clearAuthError();

  tabBtns.forEach(b => b.classList.remove('active'));
  tabBtns[0].classList.add('active');
  viewHome.hidden = false;
  viewHomework.hidden = true;
  viewSchedule.hidden = true;
});

// ---------- Tab-Navigation (Home / Hausaufgaben / Stundenplan) ----------
tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    tabBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const view = btn.dataset.view;
    viewHome.hidden = view !== 'home';
    viewHomework.hidden = view !== 'homework';
    viewSchedule.hidden = view !== 'schedule';
  });
});

// ---------- App-Start nach Login/Registrierung ----------
async function enterApp(username){
  userBadge.textContent = username;
  loginScreen.hidden = true;
  mainScreen.hidden = false;

  const dueDateInput = document.getElementById('due-date-input');
  dueDateInput.min = todayISO();
  dueDateInput.value = todayISO();

  await homework.load();
  await schedule.load();

  homework.render();
  schedule.render();
  renderHome();
}

// ---------- Übergreifende Aktualisierung bei Änderungen ----------
document.addEventListener('homework:changed', () => {
  homework.render();
  renderHome();
});

document.addEventListener('schedule:changed', () => {
  renderHome();
});

// ---------- Initialisierung ----------
homework.initHomeworkForm();
schedule.initScheduleView();

// Live-Aktualisierung (aktuelle Stunde, ausgegraute vergangene Stunden) jede Minute
setInterval(() => {
  if(auth.isLoggedIn()){
    schedule.render();
    renderHome();
  }
}, 60000);
