# Swetrix-Funnels der Leistungsseiten

Die vier deutschen Leistungsseiten (`/leistungen/ki-mcp`, `/leistungen/cloud-devops`, `/leistungen/entwicklung`, `/leistungen/beratung`) senden zwei zusätzliche Custom Events an Swetrix. Sie liefern zusammen mit dem Seitenaufruf die Schritte eines Funnels je Leistung.

## Ereignisse

| Ereignis             | Wann                                                                                                                                                            | Metadatum                                                          |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `SERVICE_STORY_VIEW` | Mindestens 50 % des Story-Abschnitts, bei sehr hohen Abschnitten (z. B. auf dem Smartphone) mindestens 50 % des Bildschirms zeigen ihn (einmal je Seitenaufruf) | `service`: `ki-mcp`, `cloud-devops`, `entwicklung` oder `beratung` |
| `SERVICE_CTA_CLICK`  | Klick auf den Button unter der Story                                                                                                                            | `service`: wie oben                                                |

Der Story-Button löst bewusst kein `CTA_CLICK` aus (das tragen Hero- und End-CTA), damit Klicks nicht doppelt gezählt werden. Ein `CONTACT_CLICK` kann zusätzlich entstehen.

## Funnel je Leistung anlegen

Die Funnels werden manuell im Swetrix-Dashboard angelegt, sie sind nicht Teil des Codes. Je Leistung `<slug>`:

1. Seitenaufruf `/leistungen/<slug>`
2. Event `SERVICE_STORY_VIEW` mit Filter `service` = `<slug>`
3. Event `SERVICE_CTA_CLICK` mit Filter `service` = `<slug>`

## Datenschutz

Swetrix läuft cookielos und selbst gehostet. Die Events nutzen weder Cookies noch Local/Session Storage, das Metadatum enthält nur den festen Leistungs-Slug und keine personenbezogenen Daten. Ohne `PUBLIC_SWETRIX_PROJECT_ID` und `PUBLIC_SWETRIX_API_URL` wird nichts gesendet.

## Build-Konfiguration

Beide Variablen `PUBLIC_SWETRIX_PROJECT_ID` und `PUBLIC_SWETRIX_API_URL` müssen in Netlify als Build-Variablen für den Production-Kontext gesetzt sein. Fehlt eine, warnt der Build im Log und liefert kein Tracking aus (der Build läuft trotzdem durch).

## Grenzen

Die englischen Leistungsseiten haben noch keinen Story-Abschnitt und sind nicht abgedeckt.
