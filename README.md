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

`storage.js` speichert aktuell alles über **`localStorage`** — das funktioniert sofort
auf jeder echten Website (GitHub Pages, eigene Domain, ...), ganz ohne Backend.

**Der Haken:** `localStorage` gehört zu einem einzelnen Browser auf einem einzelnen
Gerät. Man kann sich also auf demselben Gerät registrieren und später wieder einloggen
(die Daten sind da), aber **nicht** auf dem Handy registrieren und am PC einloggen —
dafür bräuchte es ein echtes Backend mit Datenbank.

Für einen echten geräteübergreifenden Login ist der nächste Schritt ein eigenes kleines
Backend (z. B. Node/Express + Datenbank, oder ein Baas wie Supabase/Firebase). Dann
werden `getItem`/`setItem`/`removeItem` zu `fetch()`-Aufrufen an deine API — der Rest
der App (auth.js, homework.js, schedule.js, home.js) muss dafür **nicht** verändert
werden, da er ausschließlich diese drei Funktionen kennt.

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
