# MukiMuisti

Muumimukien keräilijän muistiapu: katso kaupassa, onko muki jo omassa kaapissasi.

**Avaa sovellus:** https://pilcq.github.io/mukimuisti/

- **Kokoelma** ruudukkona tai listana, haku ja suodatus
- **Arvo**: koko kokoelman hintahaarukka, omat hankintahinnat ja arvokkaimmat mukit
- **Kauppatila**, joka varoittaa, jos muki löytyy jo kokoelmasta
- **Viivakoodi**: skannaa kameralla tai kirjoita numerot. Sovellus tunnistaa koodit, jotka olet tallentanut omiin mukeihisi
- **Omat kuvat** kameralla tai galleriasta
- **Mukilista sähköpostilla** itselle tai muulle vastaanottajalle, oman sähköpostisovelluksen kautta
- **Varmuuskopio** tiedostoon ja palautus siitä
- Toimii ilman verkkoa ensimmäisen avauksen jälkeen

## Asennus puhelimeen

- **iPhone:** avaa sivu Safarissa, valitse Jaa ja sitten Lisää Koti-valikkoon.
- **Android:** avaa sivu Chromessa, avaa valikko ja valitse Lisää aloitusnäytölle tai Asenna sovellus.

## Hyvä tietää

- Kokoelma tallentuu vain käyttämääsi selaimeen. Ota varmuuskopio asetuksista.
- Kuvantunnistus on prototyypissä simuloitu ja vertaa vain kuvan värejä. Oikea tunnistuspalvelu liitetään funktioon `recognizeMug`. API-avainta ei saa tallentaa tähän repositorioon.
- Luettelon hinnat ovat [Muumimukit.comin](https://www.muumimukit.com/) arvioita vuodelta 2023.

## Tiedostot

| Tiedosto | Tarkoitus |
|---|---|
| `index.html` | Koko sovellus ja mukiluettelo `MUG_CATALOG_DB` |
| `sw.js` | Käyttö ilman verkkoa |
| `vendor/` | [ZXing](https://github.com/zxing-js/library) viivakoodin lukuun (Apache 2.0) |
| `manifest.webmanifest`, `icons/` | Asennus aloitusnäytölle |

Epävirallinen harrasteprojekti. Ei yhteyttä Moomin Charactersiin eikä Arabiaan. Repositoriossa ei ole virallisia Muumi-kuvituksia.
