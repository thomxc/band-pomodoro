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

Vereist Node.js 22.7 of nieuwer.

```
npm install
npm test
npm run build
```

Het resultaat is `dist/nl.bandpomodoro.app.debug.1.0.0.rpk`, ondertekend met de debugsleutel van Xiaomi's `aiot-toolkit`.

## Installeren met Gadgetbridge

Open het `.rpk`-bestand op je telefoon met Gadgetbridge terwijl de band verbonden is. Dit is niet getest op een
Band 8 Pro: rpk-ondersteuning is voor zover bekend getest op de Mi Band 9
([#5864](https://codeberg.org/Freeyourgadget/Gadgetbridge/pulls/5864)). Gebruik de nieuwste versie.

## Structuur

- `src/common/timer.js`: timerlogica, zonder afhankelijkheid van de band
- `src/pages/index/index.ux`: scherm, opslag, trilling
- `test/timer.test.js`: tests van de timerlogica
