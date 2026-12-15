# Seizoensthemas (probeersel)

Seizoensversiering over alle Home Assistant-dashboards, zonder de dashboards aan te passen.

- **Kerst**: sneeuw, een sneeuwrand met ijspegels en hulst.
- **Oud en nieuw**: vuurwerk, een gouden slinger met het nieuwe jaartal en champagne.

## Installeren
1. Instellingen > Marketplace > **Add from link** en plak `https://github.com/crryp/ha-seasonal-themes` (Home Assistant ouder dan 2026.11: voeg hem in HACS toe als eigen repository, type Integratie).
2. Download **Seizoensthemas** en herstart Home Assistant.
3. Instellingen > Apparaten & diensten > Integratie toevoegen > Seizoensthemas.
4. Ververs de pagina.

Handmatig kan ook: kopieer `custom_components/seizoensthemas` naar `/config/custom_components/` en herstart.

## Bedienen
- **Thema**: Automatisch, Geen of een vast thema.
- **Sneeuw en vuurwerk** en **Randversiering**: los aan en uit.
- Per apparaat: open Home Assistant eenmalig met `?seizoen=rustig` (geen sneeuw of vuurwerk), `?seizoen=uit` of `?seizoen=aan` achter de URL.

## Instellen
Instellingen > Apparaten & diensten > Seizoensthemas > tandwiel.

- **Algemeen**: hoeveelheid sneeuw en vuurwerk, kleuren, achtergrond en versiering onderaan.
- **Per thema**: automatisch aan of uit, en de periode als dag-maand. Standaard Kerst van 06-12 t/m 06-01 en Oud en nieuw van 31-12 t/m 01-01. Bij overlap wint de kortste periode.

## Verwijderen
Verwijder de integratie, daarna de map, en herstart.
