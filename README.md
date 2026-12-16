# Seizoensthemas (probeersel)

Seizoensversiering over alle Home Assistant-dashboards, zonder de dashboards aan te passen.

| Thema | Standaardperiode | Versiering |
|---|---|---|
| Verjaardag | op de dag zelf | ballonnen, taart, spandoek met de naam |
| Valentijn | 14-02 | zwevende hartjes, liefdesbrief |
| Carnaval | berekend, vrijdag t/m dinsdag | confetti, vlaggetjes, zotskap |
| Lente | 20-03 t/m 21-03 | vlinders, bloesemslinger, tulpen |
| Pasen | berekend, vanaf een week ervoor t/m tweede paasdag | bloesem, eieren, paashaas |
| Koningsdag | berekend, 27-04 (of 26-04 als dat een zondag is) | oranje confetti, vlaggetjes, tompouce, kroon |
| Zomer | 21-06 t/m 22-06 | zeepbellen, ijsjes, zon, strand |
| Herfst | 22-09 t/m 23-09 | vallende bladeren, eikels, egel |
| Halloween | 24-10 t/m 31-10 | vleermuizen, spinnen, pompoenen |
| Sinterklaas | 15-11 t/m 05-12 | strooigoed, chocoladeletters, daken |
| Winter | 21-12 t/m 22-12 | sneeuw, dennenbomen, sneeuwpop |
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
- **Bewegende effecten** en **Randversiering**: los aan en uit. Zonder bewegende effecten staat ook de randversiering stil.
- Na 5 minuten zonder aanraking, muis of toetsenbord staat de beweging stil; de versiering blijft staan. Bij de eerste beweging gaat alles weer door. Handig voor een wandtablet die de hele dag aanstaat. Het aantal minuten stel je in onder Algemeen; 0 is nooit stilzetten.
- Per apparaat: open Home Assistant eenmalig met `?seizoen=rustig` (geen bewegende effecten), `?seizoen=uit` of `?seizoen=aan` achter de URL.

## Instellen
Instellingen > Apparaten & diensten > Seizoensthemas > tandwiel.

- **Algemeen**: hoeveelheid bewegende effecten, kleuren, achtergrond, versiering onderaan, of het dashboard iets omlaag schuift zodat de versiering niet over de badges hangt, en na hoeveel minuten zonder aanraking de beweging stilstaat.
- **Per thema**: automatisch aan of uit, en de periode als dag-maand. Bij overlap wint de kortste periode.
- **Carnaval, Pasen en Koningsdag** worden elk jaar uitgerekend; je stelt in hoeveel dagen ze eerder beginnen of langer doorgaan.

## Verjaardagen
Klik op de pagina van de integratie op **Verjaardag toevoegen** en vul een naam en een datum in: `dd-mm`, of `dd-mm-jjjj` om ook de leeftijd te tonen. Voeg zoveel mensen toe als je wilt.

Een verjaardag gaat altijd voor, ook boven een vast gekozen thema. Alleen bij **Geen** blijft alles uit. Naam en leeftijd zijn zichtbaar voor iedereen die op je Home Assistant kan inloggen.

## Verwijderen
Verwijder de integratie, daarna de map, en herstart.
