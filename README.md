# Akram Elgadra Tennisplatz Service

Rein statische Website ohne Framework und ohne Build-Schritt. Alle Schriften und Bilder liegen lokal im Repository.

## Lokal starten

Beliebigen statischen Server im Projektordner starten, zum Beispiel:

```bash
python3 -m http.server 5173
```

## Kopf, Fuß und Head synchronisieren

Änderungen an `partials/head.html`, `partials/header.html` oder `partials/footer.html` werden per Skript auf alle sieben Seiten übertragen:

```bash
node scripts/sync-partials.mjs
```

## Automatisierte Prüfung

Prüft WCAG-AA-Kontraste in Hell und Dunkel, Verbot von Gedankenstrichen und Semikolons in sichtbaren Texten, strikte Trennung von Icon oder Text auf Bedienelementen sowie externe Anfragen:

```bash
node scripts/audit.mjs
```

## Veröffentlichung auf GitHub Pages

1. Änderungen zuerst auf dem Vorschau-Branch (`preview/redesign`) prüfen.
2. Nach Freigabe in `main` mergen und auf GitHub pushen.
3. Unter **Settings, Pages** als Quelle **GitHub Actions** wählen. Der Workflow veröffentlicht das statische Verzeichnis ohne Build-Schritt.
