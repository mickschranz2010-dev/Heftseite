// storage.js — Persistenz-Schicht der App.
//
// Nutzt localStorage — funktioniert sofort auf jeder echten Website (GitHub Pages,
// eigene Domain, ...), ganz ohne Backend. Der Haken: Daten bleiben PRO GERÄT/BROWSER.
// Man kann sich also auf demselben Gerät registrieren und wieder einloggen, aber
// nicht "auf dem Handy registrieren, am PC einloggen" — dafür bräuchte es ein
// echtes Backend mit Datenbank (siehe README.md, Abschnitt "Nächste sinnvolle Schritte").
//
// Der Rest der App kennt ausschließlich getItem/setItem/removeItem und muss bei
// einem späteren Umstieg auf ein Backend NICHT verändert werden — nur diese Datei.

export async function getItem(key) {
  try {
    return localStorage.getItem(key);
  } catch (err) {
    console.error('Storage-Fehler beim Lesen von "' + key + '":', err);
    return null;
  }
}

export async function setItem(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (err) {
    console.error('Storage-Fehler beim Speichern von "' + key + '":', err);
    return false;
  }
}

export async function removeItem(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (err) {
    console.error('Storage-Fehler beim Löschen von "' + key + '":', err);
    return false;
  }
}
