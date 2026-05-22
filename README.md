# 🥗 Kalorien Tracker

Persönliche Kalorien-Tracking App mit KI-Vorschlägen und Spracheingabe.

---

## 🚀 Einmalig einrichten (ca. 10 Minuten)

### Schritt 1 — GitHub Repository erstellen

1. Gehe zu [github.com](https://github.com) und erstelle einen kostenlosen Account (falls noch keinen)
2. Klicke oben rechts auf **„+"** → **„New repository"**
3. Name: `kalorien-app`
4. Stelle sicher: **Public** ist ausgewählt
5. Klicke **„Create repository"**

### Schritt 2 — Dateien hochladen

1. Im neuen Repository klicke auf **„uploading an existing file"**
2. Lade **alle Dateien aus diesem Ordner** hoch (komplett, mit Unterordnern)
   - Am einfachsten: Den ganzen `kalorien-app` Ordner als ZIP zippen, dann entpacken und alle Dateien per Drag & Drop hochladen
3. Klicke **„Commit changes"**

> ⚠️ Wichtig: Die Ordnerstruktur muss erhalten bleiben (`src/App.jsx`, `src/main.jsx` usw.)

### Schritt 3 — Netlify verbinden

1. Gehe zu [netlify.com](https://netlify.com) → kostenlos registrieren mit deinem GitHub Account
2. Klicke **„Add new site"** → **„Import an existing project"**
3. Wähle **GitHub** → wähle dein `kalorien-app` Repository
4. Build-Einstellungen werden automatisch erkannt (steht in `netlify.toml`)
5. Klicke **„Deploy site"**

Nach ~1 Minute bekommst du eine URL wie: `https://kalorien-app-xyz.netlify.app`

**Diese URL ist deine App — für immer kostenlos und immer erreichbar!**

### Schritt 4 — Auf iPhone als App speichern

1. Öffne deine Netlify-URL in **Safari** auf dem iPhone
2. Tippe auf das **Teilen-Symbol** (Kasten mit Pfeil nach oben)
3. Scrolle nach unten → **„Zum Home-Bildschirm"**
4. Name eingeben z. B. „Kalorien" → **Hinzufügen**

Jetzt hast du ein App-Icon auf deinem Homescreen! 🎉

---

## 🔑 OpenAI API-Key

Beim ersten Start fragt die App nach einem API-Key für die KI-Funktionen (Vorschläge & Spracheingabe).

1. Gehe zu [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Registriere dich kostenlos
3. Gehe zu **„API Keys"** → **„Create Key"**
4. Kopiere den Key (beginnt mit `sk-...`)
5. Füge ihn beim ersten App-Start ein

Der Key wird **nur lokal in deinem Browser** gespeichert.

---

## 💾 Datenspeicherung

Alle deine Trackings werden im **lokalen Browser-Speicher** (localStorage) gesichert.
Solange du immer dieselbe URL öffnest, bleiben alle Daten erhalten — auch nach Wochen.

---

## 🔄 App aktualisieren

Wenn du die App updaten möchtest: Einfach die geänderte `src/App.jsx` auf GitHub hochladen → Netlify deployed automatisch.
