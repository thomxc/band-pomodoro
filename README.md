# Band Pomodoro

Pomodoro-timer voor de Xiaomi Smart Band 8 Pro (336 × 480), gebouwd als Vela JS quick app.

- 25 min focus, 5 min pauze, na 4 rondes 15 min lange pauze. Alles is instelbaar.
- Drie lange trillingen aan het einde van een fase. De volgende fase start pas als je op Start tikt.
- De stand blijft bewaard. De tijd volgt uit de eindtijd en klopt dus ook nadat de app gesloten was.

## Laat de app open tijdens een ronde

Vela stopt een app op de achtergrond, tenzij die bijvoorbeeld audio of locatie gebruikt
([documentatie](https://iot.mi.com/vela/quickapp/zh/guide/framework/other/background-running.html)).
Is de app gesloten, dan komt er **geen trilling** aan het einde van een fase.

Daarom vraagt de app het scherm aan te laten zolang de timer loopt. Dat kost batterij; zet het uit via
Instellen > Scherm aan. Of de Band 8 Pro dit verzoek ondersteunt, is nog niet bevestigd.

## Bouwen

Vereist Node.js 22.12 of nieuwer.

```
npm install
npm test
npm run build
```

Het resultaat is `dist/nl.bandpomodoro.app.debug.<versie>.rpk`, ondertekend met de debugsleutel van Xiaomi's `aiot-toolkit`.

## Installeren met Gadgetbridge

Open het `.rpk`-bestand op je telefoon met Gadgetbridge terwijl de band verbonden is. Installeren en openen
is gelukt op een Band 8 Pro.

## Tekst is een afbeelding

De Band 8 Pro negeert `font-size` en toont elke `<text>` in dezelfde kleine letter. Vaste tekst staat daarom als
PNG in `src/common/text`. Tekst of kleuren wijzigen doe je in `tools/render-assets.js`; voer dat daarna uit
(vereist Playwright met Chromium en het lettertype Inter).

De cijfers en rondestippen veranderen tijdens gebruik en bestaan daarom uit gekleurde vlakken: afbeeldingen
wisselen ververste op de band maar eens in de paar seconden.

## Structuur

- `src/common/timer.js`: timerlogica, zonder afhankelijkheid van de band
- `src/pages/index/index.ux`: scherm, opslag, trilling
- `tools/render-assets.js`: maakt de tekstafbeeldingen en het icoon
- `src/common/colors.js`: kleur per fase
- `test/`: tests van de timerlogica en de maten van de afbeeldingen
