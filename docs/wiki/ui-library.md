# Gemeinsame UI-Bibliothek

Die Website verwendet die Website-Komponenten aus `@kieksme/kieksme-astro`. Die bisherigen Imports unter `src/components/ui/atoms/` und fünf `molecules/`-Dateien sind Kompatibilitätseinstiege, damit bestehende Seiten ihre Props und Slots behalten.

Die Markenfarben in `CustomStyles.astro` werden direkt aus dem Tokenpaket geladen. Die bisherige lokale Farbdatei bleibt vorerst als historische Referenz erhalten und ist nicht mehr eingebunden.

Zentrale Implementierung: `kieks.me.ui/packages/astro/src/components/`. Farben, Typografie, Karten-, Button- und Dekorationsvarianten stammen weiterhin aus der Website. Änderungen an diesen Komponenten werden zentral vorgenommen und vor einer Paketübernahme gegen die Website geprüft.

Beide Pakete kommen aus der öffentlichen npm-Registry und sind über das pnpm-Lockfile festgeschrieben. Renovate (`renovate.json`) bündelt Updates in der Gruppe „kieks.me UI“ und merged Minor- und Patch-Updates nach grüner CI automatisch. Solange die Pakete in 0.x sind, kann auch ein Minor-Update Breaking Changes enthalten.

Nach Paketupdates: Lockfile gezielt aktualisieren, anschließend Frozen-Installation, `pnpm run check:astro`, `pnpm exec vitest run` und `pnpm run build`. Sichtbare Änderungen an der Website benötigen zusätzlich einen Vergleich mit dem vorherigen Stand bei Hell/Dunkel und Desktop/Mobil. Die Extraktion selbst soll die Website nicht umgestalten.

## Was lokal bleibt

Header, Footer, CTA-Abschnitte, Team- und KI-Team-Karten und die übrigen Bausteine unter `src/components/ui/` ohne Paket-Import sind spezifisch für die Website. Sie wandern erst in die Bibliothek, wenn ein zweiter Nutzer sie braucht.

Tailwind muss das ganze Paket durchsuchen (`tailwind.config.js`), sonst fehlen Klassen der Bibliothek.

## Lokale Organismen

`src/components/ui/organisms/ServiceStory.astro` ist ein lokaler Baustein der Website (nicht Teil des Pakets). Er zeigt auf den deutschen Leistungsseiten ein Szenario mit Ausgangslage, Problem, Weg und Ergebnis sowie einen Button zu `BOOKING_URL`. Props: `service` (Slug), `sticker`, `title`, `parts` (vier Teile mit `heading` und `text`), `ctaText`. Der Abschnitt trägt `data-swetrix-story`, der Button `data-swetrix-service` für das Tracking, siehe [Swetrix-Funnels](swetrix-funnels.md).
