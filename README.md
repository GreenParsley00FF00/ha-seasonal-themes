# Seizoensthemas (probeersel)

Seizoensversiering over alle Home Assistant-dashboards, zonder de dashboards aan te passen.

| Thema | Standaardperiode | Versiering |
|---|---|---|
| Valentijn | 14-02 | zwevende hartjes, liefdesbrief |
| Carnaval | berekend, vrijdag t/m dinsdag | confetti, vlaggetjes, zotskap |
| Pasen | berekend, vanaf een week ervoor t/m tweede paasdag | bloesem, eieren, paashaas |
| Halloween | 24-10 t/m 31-10 | vleermuizen, spinnen, pompoenen |
| Sinterklaas | 15-11 t/m 05-12 | strooigoed, chocoladeletters, daken |
| Kerst | 06-12 t/m 06-01 | sneeuw, ijspegels, hulst |
| Oud en nieuw | 31-12 t/m 01-01 | vuurwerk, jaartal, champagne |

## Installeren
1. Instellingen > Marketplace > **Add from link** en plak `https://github.com/crryp/ha-seasonal-themes` (Home Assistant ouder dan 2026.11: voeg hem in HACS toe als eigen repository, type Integratie).
2. Download **Seizoensthemas** en herstart Home Assistant.
3. Instellingen > Apparaten & diensten > Integratie toevoegen > Seizoensthemas.
4. Ververs de pagina.

Handmatig kan ook: kopieer `custom_components/seizoensthemas` naar `/config/custom_components/` en herstart.

## Bedienen
- **Thema**: Automatisch, Geen of een vast thema.
- **Bewegende effecten** en **Randversiering**: los aan en uit.
- Per apparaat: open Home Assistant eenmalig met `?seizoen=rustig` (geen bewegende effecten), `?seizoen=uit` of `?seizoen=aan` achter de URL.

## Instellen
Instellingen > Apparaten & diensten > Seizoensthemas > tandwiel.

- **Algemeen**: hoeveelheid bewegende effecten, kleuren, achtergrond en versiering onderaan.
- **Per thema**: automatisch aan of uit, en de periode als dag-maand. Bij overlap wint de kortste periode.
- **Carnaval en Pasen** worden elk jaar uitgerekend; je stelt in hoeveel dagen ze eerder beginnen of langer doorgaan.

## Verwijderen
Verwijder de integratie, daarna de map, en herstart.
