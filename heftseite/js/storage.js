// storage.js — Persistenz-Schicht der App.
//
// AKTUELL: nutzt die Speicher-API der Claude-Artifacts (window.storage).
// Diese API ist NUR verfügbar, wenn die Seite innerhalb von Claude.ai läuft.
//
// Für eine echte Veröffentlichung (eigene Domain, GitHub Pages, Netlify, ...)
// muss NUR DIESE DATEI ausgetauscht werden — der Rest der App kennt ausschließlich
// getItem/setItem/removeItem. Siehe README.md für Details und Alternativen
// (localStorage vs. eigenes Backend).

const SHARED = true; // Konten/Daten sollen für den Login geräteübergreifend gelten

export async function getItem(key){
  try{
    const res = await window.storage.get(key, SHARED);
    return res ? res.value : null;
  } catch(err){
    return null;
  }
}

export async function setItem(key, value){
  try{
    const res = await window.storage.set(key, value, SHARED);
    return !!res;
  } catch(err){
    console.error('Storage-Fehler beim Speichern von "' + key + '":', err);
    return false;
  }
}

export async function removeItem(key){
  try{
    await window.storage.delete(key, SHARED);
    return true;
  } catch(err){
    return false;
  }
}
