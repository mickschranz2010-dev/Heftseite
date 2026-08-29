// auth.js — Registrierung, Login, Logout.
// Der Login-Status lebt nur im Speicher der laufenden Seite (nicht persistiert) —
// nach einem Neuladen muss man sich neu einloggen, die Daten selbst bleiben
// aber unter dem Namen gespeichert. Siehe README.md.

import { getItem, setItem } from './storage.js';
import { slugify, hashPassword, randomSaltHex, todayISO } from './utils.js';

let currentUser = null;
let userSlug = null;

export function getSession(){
  return { username: currentUser, slug: userSlug };
}

export function isLoggedIn(){
  return !!userSlug;
}

export async function register(name, password, passwordRepeat){
  name = (name || '').trim();
  if(!name) throw new Error('Bitte einen Namen eingeben.');
  if(!password || password.length < 4) throw new Error('Das Passwort muss mindestens 4 Zeichen haben.');
  if(password !== passwordRepeat) throw new Error('Die Passwörter stimmen nicht überein.');

  const slug = slugify(name);
  if(!slug) throw new Error('Bitte einen gültigen Namen eingeben.');

  const existingRaw = await getItem('account:' + slug);
  if(existingRaw) throw new Error('Dieser Name ist schon vergeben. Bitte einloggen oder einen anderen Namen wählen.');

  const salt = randomSaltHex();
  const hash = await hashPassword(password, salt);
  const ok = await setItem('account:' + slug, JSON.stringify({
    username: name, salt, hash, createdAt: todayISO()
  }));
  if(!ok) throw new Error('Registrierung fehlgeschlagen — bitte nochmal versuchen.');

  currentUser = name;
  userSlug = slug;
  return { username: name, slug };
}

export async function login(name, password){
  name = (name || '').trim();
  if(!name || !password) throw new Error('Bitte Name und Passwort eingeben.');

  const slug = slugify(name);
  const raw = await getItem('account:' + slug);
  if(!raw) throw new Error('Kein Konto mit diesem Namen gefunden. Noch nicht registriert?');

  const account = JSON.parse(raw);
  const hash = await hashPassword(password, account.salt);
  if(hash !== account.hash) throw new Error('Falsches Passwort.');

  currentUser = account.username;
  userSlug = slug;
  return { username: account.username, slug };
}

export function logout(){
  currentUser = null;
  userSlug = null;
}
