---
name: new-page-og-tests
description: Neue Inhaltsseiten und Seitenrouten für kieks.me in Astro oder im Website-CMS umsetzen. Für jede neue Seite ein inhaltlich passendes Open-Graph-PNG im gemeinsamen kieks.me-Pop-Art-Stil erstellen, in die Metadaten einbinden und automatisierte Seitentests ergänzen und ausführen.
---

# Neue Seite mit Open-Graph-PNG und Tests

## Route und Inhalt bestimmen

- Ermittle die neue Route, ihre Sprachvarianten, ihren Hauptinhalt und die wichtigste Aktion oder Funktion. Prüfe vergleichbare Routen unter `src/pages/`, das gemeinsame Layout und die Tests.
- Wende den Ablauf auch auf neue Inhaltsseiten über bestehende dynamische Routen an. Reine Weiterleitungen und API-Endpunkte erhalten keine Bildkarte. Für private Blogentwürfe gilt der Skill `draft-datahub-blog`. Teste neue CMS-Seiten über den öffentlichen Build mit synthetischen Testdaten.

## Bild im gemeinsamen Stil erstellen

- Verwende die vorhandene kieks.me-OG-Vorlage. Falls es noch keine gemeinsame Vorlage gibt, lege sie bei der ersten Seite als wiederverwendbare Quelldatei im Repository an. Nutze dafür diese Gestaltungsvorgaben und die Markenreferenzen `docs/wiki/pop-art-layout.md`, `docs/wiki/pop-art-logo.md` und `src/assets/styles/brand-colors.css`.
- Setze eine feste Fläche von **1200 × 630 px** mit Aqua als Hintergrund, Navy für die Schrift und Fuchsia für einen harten Schlagschatten. Verwende die Überschriftenschrift der Website. Halte mindestens 64 px Abstand zum Bildrand. Platziere das unveränderte runde Logo oben links, den kurzen Titel links und ein klar umrissenes Motiv rechts. Halte Raster, Logo, Schrift, Farben und Schatten für jede Karte gleich.
- Leite Titel und Motiv aus dem tatsächlichen Seiteninhalt ab. Setze den Titel in der Seitensprache mit höchstens drei Zeilen. Korrigiere zu lange Titel durch Kürzen oder gezielte Umbrüche. Das Motiv soll das Thema auch in kleiner Vorschau erkennbar machen. Halte etwaige generierte Motive frei von eingebettetem Text und Logo und füge beides in der gemeinsamen Vorlage hinzu.
- Rendere ein echtes PNG und prüfe das fertige Bild visuell in voller Größe und als kleine Vorschau auf Lesbarkeit, Beschnitt und Markenstil. Lege statische Karten mit eindeutigen, aus Route und bei Bedarf Sprache abgeleiteten Dateinamen unter `public/og/` ab, sofern das Projekt dafür noch keinen etablierten Ablageort hat. Bei CMS-Seiten verwende die vorgesehene Medienreferenz für die zugehörige Seite.

## Metadaten einbinden

- Verbinde das PNG über `metadata.openGraph.images` im gemeinsamen Layout beziehungsweise über das entsprechende CMS-Feld. Setze einen aussagekräftigen Bildalttext in der Seitensprache und gib die tatsächlichen Abmessungen an. Stimme OG-Titel und Beschreibung auf die Seite ab.
- Prüfe `src/components/common/Metadata.astro` und `src/utils/images.ts`. Die gewöhnliche OG-Bildoptimierung kann zu JPEG konvertieren. Stelle für die neuen Karten sicher, dass der Produktionsbuild unter der absoluten `og:image`-URL das PNG ausliefert. Falls eine Anpassung nötig ist, begrenze sie auf den vorgesehenen PNG-Pfad. Prüfe den relevanten Build, bevor du die Einbindung als fertig meldest.

## Tests ergänzen und ausführen

- Ergänze für jede neue Seite automatisierte Tests im bestehenden Testaufbau. Prüfe, dass die Route im Build vorhanden oder über den Testserver erreichbar ist und Überschrift sowie zentrale Inhalte ausgibt. Teste vorhandene Hauptaktionen wie CTA-Ziel, Formular oder Interaktion. Decke neue Sprachvarianten und repräsentative Slugs dynamischer Routen ab.
- Ergänze im statischen SEO-Test (`scripts/test-seo-static.mjs`, mit `parseHead` aus `scripts/lib/seo-audit.mjs`) oder im passenden CMS-Build-Test eine seitenspezifische Prüfung. Werte das gerenderte HTML aus und vergleiche `og:image` mit der erwarteten absoluten HTTPS-URL. Löse den Pfad aus dem Meta-Tag auf das ausgelieferte Asset auf und prüfe dessen Inhalt, Format und Maße, etwa mit `sharp`. Der Test muss bei fehlender Datei, generischem Fallback, abweichendem Format oder Abmessungen ungleich 1200 × 630 fehlschlagen. Prüfe den Bildalttext im HTML, sofern die gemeinsame Metadatenkomponente ihn ausgibt, und bei einem HTTP-Test den Content-Type `image/png`.
- Nutze `test/unit/` und Vitest für passende Logik- und Komponententests. Binde die neuen Prüfungen in den vorhandenen automatisierten Testlauf ein. Führe die betroffenen Vitest-Tests mit `pnpm exec vitest run`, den Produktionsbuild mit `pnpm run build` und den ergänzten statischen Test nach dem Build aus. Verwende für CMS-Integrationstests den vorhandenen synthetischen Ablauf.

Die Seite ist fertig, sobald das geprüfte PNG eingebunden ist und die neuen Tests bestanden haben. Nenne in der Übergabe die Route, den PNG-Pfad und die ausgeführten Tests mit Ergebnis. Führe blockierte Prüfungen mit ihrem konkreten Grund auf.
