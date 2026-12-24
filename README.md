# MukiMuisti

Muumimukien keräilijän muistiapu puhelimeen. Kaupassa näet heti, onko muki jo omassa kaapissasi, joten et osta samaa vahingossa kahdesti.

**Sovellus:** https://pilcq.github.io/mukimuisti/

<img src="kuvat/kokoelma.png" width="260" alt="Kokoelma: kuusi mukia ruudukkona ja koko kokoelman hintahaarukka"> <img src="kuvat/kauppatila.png" width="260" alt="Kauppatila: vastaus Sinulla on jo tämä heti hakukentän alla"> <img src="kuvat/arvo.png" width="260" alt="Kokoelman arvo: hintahaarukka, hankintahinnat ja arvokkaimmat mukit">

Kuvissa on esimerkkitietoja.

## Ominaisuudet

- **Kokoelma** ruudukkona tai listana. Hae nimellä, värillä, hahmolla, vuodella tai viivakoodilla, ja suodata ja järjestä mukit.
- **Kauppatila** kertoo, löytyykö muki jo kokoelmastasi. Hae kirjoittamalla tai viivakoodilla. Kuvasta saat ehdotuksia värin perusteella. Haku sietää kirjoitusvirheitä ja näyttää saman hahmon omat mukisi, jos tarkkaa nimeä ei löydy.
- **Viivakoodi** luetaan kameralla tai kuvasta, tai numerot voi kirjoittaa. Sovellus tunnistaa koodit, jotka olet tallentanut omiin mukeihisi. Luettelossa ei ole koodeja valmiina.
- **Koko kokoelman hintahaarukka** näkyy yläreunassa. Napauta sitä, niin näet myös hankintahinnat ja arvokkaimmat mukit.
- **Mukin tiedot:** kuva, julkaisuvuodet, väri, hahmo, hinta-arvio, hankintahinta, määrä, kunto, tarra, viivakoodi ja muistiinpanot. Vain nimi on pakollinen. Lisäyslomakkeessa näkyvät heti nimi, kuva ja määrä, ja muut ovat Lisätiedot-kohdassa.
- **Tiedot täyttyvät itsestään**, kun muki on sovelluksen 23 mukin luettelossa. Linkki hinta-arvioon syntyy jokaiselle mukille.
- **Mukilista sähköpostilla** itselle tai muulle. Viesti avautuu omaan sähköpostisovellukseesi, ja hankintahinnat voi jättää pois.
- **Varmuuskopio** tiedostoon ja palautus siitä.
- Toimii ilman verkkoa ensimmäisen avauksen jälkeen. Vaalea ja tumma ulkoasu.

## Kuntoluokat

| Kunto | Tarkoittaa |
|---|---|
| Uudenveroinen | Ei käytön jälkiä |
| Hyvä | Vähän käytön jälkiä, esimerkiksi pieniä naarmuja |
| Käytetty | Selviä käytön jälkiä, mutta muki on ehjä |
| Vaurioitunut | Särö, lohkeama tai korjattu kohta |

Lisäksi voit merkitä, onko tarra tallella. Luokat mukailevat [Finmugin kuntoluokkia](https://finmug.fi/en/pages/finmugin-kuntoluokat-tarravaihtoehdot-ja-pohjaleimat), ja Vaurioitunut on oma lisäys. Kunto ei muuta hinta-arviota.

## Asennus puhelimeen

- **iPhone:** avaa sovellus Safarissa ja valitse Jaa → Lisää Koti-valikkoon.
- **Android:** avaa sovellus Chromessa ja valitse valikosta ⋮ Asenna sovellus tai Lisää aloitusnäytölle.

Lisää mukit vasta aloitusnäytön kuvakkeesta avattuun sovellukseen, koska se ei välttämättä näe selaimessa tallennettuja mukeja. Voit siirtää ne varmuuskopiolla.

## Hyvä tietää

- **Tietosuoja:** mukit, kuvat ja sähköpostiosoite tallentuvat vain omaan selaimeesi. Jos tyhjennät selaimen tiedot, kokoelma katoaa, joten ota varmuuskopio.
- **Kuvasta sovellus ehdottaa vain samanvärisiä mukeja.** Se ei tunnista mukia, joten tarkista ehdotus aina itse.
- **Uusi kokoelma alkaa tyhjänä.** Tyhjän hyllyn painike **Kokeile esimerkeillä** lisää kuusi esimerkkimukia, jotka voi poistaa yhdellä napautuksella.
- **Hinta-arviot** ovat [Muumimukit.comin](https://www.muumimukit.com/) arvioita vuodelta 2023 ja suuntaa-antavia.

## Kehittäjälle

| Tiedosto | Tarkoitus |
|---|---|
| `index.html` | Koko sovellus ja mukiluettelo `MUG_CATALOG_DB` |
| `sw.js` | Käyttö ilman verkkoa. Nosta `CACHE`-versiota, kun tiedostoluettelo muuttuu |
| `manifest.webmanifest`, `icons/` | Asennus aloitusnäytölle |
| `vendor/` | [ZXing](https://github.com/zxing-js/library) viivakoodin lukuun (Apache 2.0) |

Koontivaihetta ei ole: `main`-haaran muutos julkaistaan GitHub Pagesiin. Oikea kuvantunnistus liitetään funktioon `recognizeMug` oman palvelimen kautta. API-avainta ei saa tallentaa tähän repositorioon.

## Tuki

Löysitkö virheen tai puuttuuko jotain? [Kerro siitä GitHubissa](https://github.com/PilcQ/mukimuisti/issues).

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-pilcq-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/pilcq)

Epävirallinen [Kulppa Labsin](https://www.kulppalabs.fi/) harrasteprojekti. Ei yhteyttä Moomin Charactersiin eikä Arabiaan. Repositoriossa ei ole virallisia Muumi-kuvituksia.
