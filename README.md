# MukiMuisti

Muumimukien keräilijän muistiapu puhelimeen. Kaupassa näet heti, onko muki jo omassa kaapissasi, joten et osta samaa vahingossa kahdesti.

**Sovellus:** https://pilcq.github.io/mukimuisti/

<img src="kuvat/kokoelma.png" width="260" alt="Kokoelma: kuusi mukia ruudukkona ja koko kokoelman hintahaarukka"> <img src="kuvat/kauppatila.png" width="260" alt="Kauppatila: vastaus Sinulla on jo tämä heti hakukentän alla"> <img src="kuvat/arvo.png" width="260" alt="Kokoelman arvo: hintahaarukka, hankintahinnat ja arvokkaimmat mukit">

Kuvissa on esimerkkitietoja.

## Ominaisuudet

- **Kokoelma** ruudukkona tai listana. Hae nimellä, värillä, hahmolla, vuodella tai viivakoodilla, ja suodata ja järjestä mukit. Itse nimetyissä mukeissa lukee **Oma nimi**, ja ne saa näkyviin samannimisellä suodattimella.
- **Puuttuvat** näyttää luettelon mukit, joita sinulla ei ole. **Toivelistalle** merkitset sydämellä mukit, joita etsit. Kauppatila kertoo, kun haettu muki on toivelistalla, ja muki poistuu listalta, kun lisäät sen kokoelmaan.
- **Kauppatila** kertoo, löytyykö muki jo kokoelmastasi. Hae kirjoittamalla tai viivakoodilla. Tulokset ovat ryhmissä: ensin omat mukisi, sitten muut luettelon mukit. Kuvasta saat ehdotuksia värien ja niiden osuuksien perusteella. Haku sietää kirjoitusvirheitä ja näyttää saman hahmon omat mukisi, jos tarkkaa nimeä ei löydy.
- **Viivakoodi** luetaan kameralla tai kuvasta, tai numerot voi kirjoittaa. Sovellus tunnistaa koodit, jotka olet tallentanut omiin mukeihisi. Luettelossa ei ole koodeja valmiina.
- **Koko kokoelman hintahaarukka** näkyy yläreunassa. Sen alla lukee, miltä vuodelta arvio on ja kuinka monella mukilla on hinta. Napauta sitä, niin näet myös hankintahinnat ja arvokkaimmat mukit.
- **Mukin tiedot:** kuva, julkaisuvuodet, väri, hahmo, hinta-arvio, hankintahinta, määrä, kunto, tarra, viivakoodi ja muistiinpanot. Vain nimi on pakollinen. Lisäyslomakkeessa näkyvät heti nimi, kuva, määrä ja muistiinpanot, ja muut ovat Lisätiedot-kohdassa.
- **Tiedot täyttyvät itsestään**, kun muki on sovelluksen 120 mukin luettelossa. Luettelo täydentyy vähitellen. Hinta-arvio on valmiina 24 mukilla, ja muille syntyy linkki hinta-arvioon.
- **Mukilista sähköpostilla** itselle tai muulle. Viesti avautuu omaan sähköpostisovellukseesi, ja hankintahinnat voi jättää pois.
- **Sama kokoelma kaikilla laitteilla**, kun kirjaudut Google-tilillä. Kirjautuminen on vapaaehtoinen. Ilman verkkoa tehdyt muutokset lähtevät, kun yhteys palaa.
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

Lisää mukit vasta aloitusnäytön kuvakkeesta avattuun sovellukseen, koska se ei välttämättä näe selaimessa tallennettuja mukeja. Voit siirtää ne kirjautumalla molemmissa tai varmuuskopiolla.

## Synkronointi

Avaa asetukset oikeasta yläkulmasta ja valitse **Kirjaudu Google-tilillä** jokaisella laitteella.

- Ensimmäisellä kerralla laitteen mukit liitetään tilin mukeihin, eikä kummankaan mukeja poisteta. Jos sama muki on molemmissa, sovellus kysyy, yhdistetäänkö ne.
- Muutokset lähtevät heti. Muiden laitteiden muutokset haetaan, kun sovellus avataan tai siihen palataan, ja muuten puolen minuutin välein.
- Jos samaa mukia muutetaan kahdella laitteella, uusin muutos jää voimaan. Tämä koskee myös poistoa.
- Uloskirjautuminen poistaa mukit laitteelta, mutta ne säilyvät tilillä. **Poista mukit tililtä** poistaa ne palvelimelta ja jättää laitteille.
- Jos selaimen muisti täyttyy, osa muilta laitteilta tulevista kuvista jää vain tilille.

## Hyvä tietää

- **Tietosuoja:** ilman kirjautumista mukit ja kuvat ovat vain omassa selaimessasi. Jos tyhjennät selaimen tiedot, kokoelma katoaa, joten ota varmuuskopio. Kirjautuneena ne tallentuvat myös tilillesi: [tietosuojaseloste](https://pilcq.github.io/mukimuisti/tietosuoja.html).
- **Kuvasta sovellus ehdottaa vain samanvärisiä mukeja.** Se vertaa kuvaa luettelon väreihin ja omien mukiesi kuviin laitteessasi. Ehdotukset tarkentuvat, kun valitset mukin hahmon tai lisäät kuvan toiselta puolelta. Sovellus ei tunnista kuva-aihetta, joten tarkista ehdotus aina itse. **Katso kuva** avaa mukin sivun Muumimukit.comissa.
- **Uusi kokoelma alkaa tyhjänä.** Tyhjän hyllyn painike **Kokeile esimerkeillä** lisää kuusi esimerkkimukia, jotka voi poistaa yhdellä napautuksella.
- **Hinta-arviot** ovat [Muumimukit.comin](https://www.muumimukit.com/) arvioita vuodelta 2023 ja suuntaa-antavia.

## Kehittäjälle

| Tiedosto | Tarkoitus |
|---|---|
| `index.html` | Koko sovellus ja mukiluettelo `MUG_CATALOG_DB` |
| `sw.js` | Käyttö ilman verkkoa. Nosta `CACHE`-versiota, kun tiedostoluettelo muuttuu |
| `manifest.webmanifest`, `icons/` | Asennus aloitusnäytölle |
| `tietosuoja.html` | Tietosuojaseloste. Päivitä se, jos tallennettavat tiedot muuttuvat |
| `supabase/migrations/` | Synkronoinnin taulut ja funktiot |
| `tests/` | Synkronoinnin testit |
| `vendor/` | [ZXing](https://github.com/zxing-js/library) viivakoodin lukuun (Apache 2.0) ja [supabase-js](https://github.com/supabase/supabase-js) synkronointiin (MIT) |

Koontivaihetta ei ole: `main`-haaran muutos julkaistaan GitHub Pagesiin. Oikea kuvantunnistus liitetään funktioon `rankMugs` oman palvelimen kautta. API-avainta ei saa tallentaa tähän repositorioon. `index.html`:ssä oleva Supabasen avain on julkinen ja tarkoitettu selaimeen.

Synkronointi käyttää samaa Supabase-projektia ja Google-kirjautumista kuin [Penkistä Nousee](https://github.com/PilcQ/penkista-nousee). Mukit ovat omassa skeemassaan `mukimuisti`, ja sovellus käyttää niitä vain `mukimuisti_*`-funktioiden kautta. Kirjautuminen vaatii, että osoite `https://pilcq.github.io/mukimuisti/` on Supabasen Redirect URLs -luettelossa.

Testit: `node --test` ja `psql -v ON_ERROR_STOP=1 -f tests/mukimuisti_sync.sql` kantaan, jossa migraatiot ovat. SQL-testi peruu muutoksensa.

## Tuki

Löysitkö virheen tai puuttuuko jotain? [Kerro siitä GitHubissa](https://github.com/PilcQ/mukimuisti/issues).

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-pilcq-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/pilcq)

Epävirallinen [Kulppa Labsin](https://www.kulppalabs.fi/) harrasteprojekti. Ei yhteyttä Moomin Charactersiin eikä Arabiaan. Repositoriossa ei ole virallisia Muumi-kuvituksia.
