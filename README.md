# Seizoensthemas (probeersel)

Kerstversiering over alle Home Assistant-dashboards, zonder de dashboards aan te passen.

## Installeren
1. Instellingen > Marketplace > **Add from link** en plak `https://github.com/crryp/ha-seasonal-themes` (Home Assistant ouder dan 2026.11: voeg hem in HACS toe als eigen repository, type Integratie).
2. Download **Seizoensthemas** en herstart Home Assistant.
3. Instellingen > Apparaten & diensten > Integratie toevoegen > Seizoensthemas.
4. Ververs de pagina.

Handmatig kan ook: kopieer `custom_components/seizoensthemas` naar `/config/custom_components/` en herstart.

## Bedienen
- **Thema**: Automatisch (Kerst van 6 december t/m 6 januari), Geen of Kerst.
- **Sneeuw** en **Sneeuwrand en hulst**: los aan en uit.
- Per apparaat: open Home Assistant eenmalig met `?kerst=geensneeuw`, `?kerst=uit` of `?kerst=aan` achter de URL.

## Verwijderen
Verwijder de integratie, daarna de map, en herstart.
