# Heftseite — Hausaufgaben-Planer

Ein Schul-Planer mit Login, Hausaufgaben-Verwaltung und Stundenplan im Notizheft-Design.

## Projektstruktur

```
heftseite/
├── index.html          Einstiegsseite, bindet CSS + JS ein
├── css/
│   └── styles.css       Gesamtes Design (Notizheft-Look)
├── js/
│   ├── main.js           Einstiegspunkt: Login/Registrierung, Navigation, Start
│   ├── auth.js            Registrierung, Login, Logout
│   ├── homework.js         Hausaufgaben: Daten, Speicherung, Darstellung
│   ├── schedule.js          Stundenplan: Daten, Speicherung, Darstellung, Fächerfarben
│   ├── home.js                Dashboard: aktuelle Stunde + anstehende Hausaufgaben
│   ├── storage.js              Persistenz-Schicht (siehe unten — wichtig!)
│   └── utils.js                  Geteilte Hilfsfunktionen (Datum, Hashing, Slugs …)
└── README.md
```

## Lokal ausführen

Die App nutzt ES-Module (`<script type="module">`). Browser blockieren das
Laden von Modulen über `file://` (CORS) — du brauchst also einen kleinen
lokalen Server:

```bash
cd heftseite
python3 -m http.server 8000
# dann im Browser: http://localhost:8000
```

oder mit Node.js: `npx serve`.

## ⚠️ Wichtig: die Storage-Schicht (`js/storage.js`)

Aktuell speichert `storage.js` alle Daten über die **Speicher-API von Claude-Artifacts**
(`window.storage`). Diese Funktion gibt es **nur innerhalb von Claude.ai** — auf einer
selbst gehosteten Seite (eigene Domain, GitHub Pages, Netlify, …) existiert `window.storage`
nicht, und Login/Speichern würden dort nicht funktionieren.

Das ist bewusst so gebaut: **nur diese eine Datei** muss ausgetauscht werden, wenn du die
Seite veröffentlichst. Der Rest der App kennt ausschließlich `getItem(key)`, `setItem(key, value)`,
`removeItem(key)` und muss dafür nicht angefasst werden.

Zwei realistische Wege für die Veröffentlichung:

1. **`localStorage`** — am einfachsten, läuft sofort auf jedem Webhost.
   Nachteil: Daten bleiben **pro Gerät/Browser**. Login funktioniert dann nur
   als "Name merken", nicht geräteübergreifend.

2. **Ein eigenes kleines Backend** (z. B. Node/Express + Datenbank, oder ein
   Baas wie Supabase/Firebase) — dann werden `getItem`/`setItem`/`removeItem`
   zu `fetch()`-Aufrufen an deine API. Erst damit funktioniert "auf dem Handy
   registrieren, am PC einloggen und alles ist da" wirklich zuverlässig.

## ⚠️ Sicherheitshinweis zum Login

Passwörter werden clientseitig mit SHA-256 + Zufalls-Salt gehasht (siehe `utils.js`),
statt im Klartext gespeichert — deutlich besser als nichts, aber **kein Ersatz für ein
echtes serverseitiges Auth-System**. Für echte Schüler-Konten sollte die Passwort-Prüfung
später auf einem eigenen Server passieren (z. B. mit bcrypt/argon2 und HTTPS), nicht im
Browser. Für ein Schulprojekt/Prototyp ist der aktuelle Stand ein vertretbarer Kompromiss.

## Nächste sinnvolle Schritte

- Arbeitsplan/Lernplan-Ansicht ergänzen (aktuell nur als "bald"-Tab sichtbar)
- Eigenes Backend für echten geräteübergreifenden Login
- Passwort-Reset-Funktion
