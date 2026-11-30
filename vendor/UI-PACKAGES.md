# Versionierte UI-Pakete

Unveränderte `npm pack`-Artefakte aus [kieksme/kieks.me.ui](https://github.com/kieksme/kieks.me.ui), Quellcommit `39a5002ab63fbdb27197b2cb01b7eda4b3482456`, Version `0.3.0`.

- `kieksme-kieksme-astro-0.3.0.tgz`: SHA-256 `8f5023653be67a1b0f01f516a70e5a4bd543ef3fa7efa9ea6a2350c365ff5737`
- `kieksme-kieksme-tokens-0.3.0.tgz`: SHA-256 `38e745be4f354f6a6a020864281610fb9ec67279d0ec0117295a5b88fdf95069`

Die Datei-Abhängigkeiten und ihre Integrität sind im pnpm-Lockfile festgehalten. Beide Pakete stammen aus demselben Quellstand; keine Änderungen direkt im Archiv vornehmen.

Zur Reproduktion im UI-Checkout `npm ci --ignore-scripts`, `npm run build` und `RELEASE_DIR=/tmp/kieksme-ui-release node .github/scripts/package-release.mjs` ausführen. Die Paketdateien aus diesem Verzeichnis übernehmen und das Verbraucher-Lockfile gezielt aktualisieren. Anschließend Frozen-Installation und Produktprüfungen ausführen.

Nach bestätigter npm-Veröffentlichung können die Dateiverweise durch exakt dieselbe Paketversion ersetzt werden. Keine Abhängigkeit auf einen benachbarten Checkout oder ein bewegliches `latest`.
