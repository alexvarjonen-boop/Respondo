# Respondo AI — etusivun ja V13:n toteutustarkastus

3.12.2026 · lähtöversio `f5db4bb`

## Toteutetut muutokset

| Lähtötilanne | Muutos | Tiedostot |
| --- | --- | --- |
| Tuotteen 3D-tarina oli irrallinen prototyyppi. Julkinen etusivu käytti kolmen kortin näkymää. | Etusivu käyttää nykyistä DOM-renderöintiä. Animoidussa tuotenäkymässä on tietopohja, asiakkaan oma chat, varaus ja yhteydenottopyyntö. Työpöydällä vieritys ohjaa vaiheita. Mobiilissa esimerkit ovat tavallisessa dokumenttivirrassa. | `public/app.js`, `public/index.html`, `public/premium-home.js`, `public/premium-home.css` |
| Etusivun URL:iin määritetty kieli saattoi palautua käyttäjän valinnan päälle. | Etusivu päivittää nykyisen URL:n kieliparametrin ennen renderöintiä. Muut kyselyparametrit ja ankkuri säilyvät. | `public/app.js` |
| Vastausten savutesti suodatti tuntemattomat viitteet hiljaisesti, jos vastauksessa oli myös tunnettu viite. Tyhjä siirtovastaus saattoi läpäistä testin. | Molemmat tulokset ohjataan tarkistettaviksi. Tuntematon viite näkyy korjausehdotuksissa puuttuvana vastauksen lähdetukena. | `answer-smoke-tests.mjs`, `bot-remediations.mjs`, `tests/answer-smoke-tests.test.mjs` |
| Palautusohjeen kohdetietokannassa oli oletusarvoinen `public`-skeema, jonka arkisto yritti luoda uudelleen. | Korjattiin palautusohje ja testattiin salatun arkiston palautus eristettyyn PostgreSQL 17 -tietokantaan. | `docs/DATABASE_BACKUP_RUNBOOK.md` |
| Numeerinen tarkistus ei tunnistanut esimerkiksi ruotsinkielistä viikko- tai kuukausimäärää. Kellonajan etunolla aiheutti eron. | Lisättiin FI/SV/EN-yksikkövertailuja ja kellonajan normalisointi. Vertailukelvottomat mallinumerot eivät tuota hyväksyttyä numerotarkistusta. | `answer-fact-consistency.mjs`, `tests/answer-fact-consistency.test.mjs` |

Alkuperäinen paikallinen tarkastus tehtiin vanhemmassa checkoutissa, jossa oli Starter-, Advanced- ja Business-hinnat sekä kolmen päivän kokeilu. Railwayn tuotantohaara `feature/ollama-stable-release` käyttää 250 euron kuukausihintaa ja seitsemän päivän kokeilua. Julkaisuversio säilyttää tuotantohaaran hinnaston ja demoajanvarauksen sekä ohjaa tilauslinkit olemassa olevaan `respondo_monthly`-tilaukseen.

## V13:n lähtötilanne ja avoimet kohdat

Repo sisältää aiempia toteutuksia ja testejä. Alkuperäisten 1–50 kokonaisuuksien numeroitua tilaraporttia ei löytynyt. Tarkastuksessa käytettiin Git-historiaa, testejä ja nykyisiä toteutuksia. Taulukon löydökset kuvaavat koodissa näkyvää toteutusta. Yksittäinen paikallinen testi ei osoita tuotannon käyttöönottoa, kattavuutta tai palvelutasoa.

| Kohdat | Havainto | Avoin työ |
| --- | --- | --- |
| 51–55 | `contextualizeConversationQuery`, `conversationalClarification`, `selectRelevantKnowledge` ja palvelusemantiikan testit kattavat osan jatkokysymyksistä, kirjoitusvirheistä ja puhekielestä. | Kysymyksen osien systemaattinen kattavuus, tarveperusteinen päättelybudjetti ja vastausvaihtoehtojen vertailu mitatulla aineistolla. |
| 56–60 | Maadoitetut palvelu- ja tuotejatkokysymykset sekä kolmen kielen tunnistus ovat olemassa. Tässä kierroksessa parannettiin lähteisiin sidottua numeerista arviointia. | Kielten yli säilyvät kieltoehdot, ehdolliset laskelmat ja vahvistettava monivaiheinen tarjousprosessi. Numeerinen arviointi ei ole laskentamoottori. |
| 61–64 | `website-knowledge.mjs`, tiedonkeruun testit ja `selectRelevantKnowledge` kattavat sivujen jäsentämistä, luokittelua ja rajattua tietojen valintaa. | PDF- ja dynaamisten sivujen kattavuus sekä jokaisen hakutason toiminnan mittaaminen. |
| 65–66 | `knowledge-readiness.mjs` laskee aiheiden kattavuuden määritellyllä menetelmällä ja tunnistaa puutteita sekä ristiriitoja. | Ajantasaisuuden ja lähteiden luotettavuuden mittaus. |
| 67–70 | Tuonnin tulosten hyväksyntä, vahvistettujen tuotelinkkien valinta ja aiemman tuotteen tunnistus löytyvät koodista. | Ajoitettu uudelleenhaku, poistojen tunnistus, hintojen ja saatavuuden vahvistus alkuperäisestä lähteestä sekä systemaattinen varianttien ja toimipisteiden erottelu. |
| 71–75 | Widget käyttää istuntotunnistetta. Koodissa on tuotekortteja, jatkotoimintoja, keskusteluhistoria ja työntekijälle siirto. | Sivulta toiselle jatkuvan viestihistorian, uudelleenlähetyksen, samanaikaisen siirron ja kontekstin kattava selaintestaus. |
| 76–80 | Julkisen etusivun mobiiliasettelu, fokus ja vähennetty liike päivitettiin. Dashboardissa on ohjattu käyttöönotto ja tuonnin validointitilat. | Muiden reittien ja tenant-widgetin WCAG 2.2 AA -auditointi, mobiilivirtojen testaus sekä tyhjien tilojen ja asennuksen todentamisen kattavuus. |
| 81–85 | Koodissa on tietopohjaan perustuva vastauspolku ja hyväksytyt tuonnit tallentava transaktio. | Mallipalvelun ja hybridisillan saatavuus, päästä päähän -aikarajabudjetti, palautettava tietopohjan versio sekä tietoeheyden ajastetut tarkistukset. Ollama-toteutusta ei löytynyt tästä checkoutista. |
| 86–90 | Encrypted Backup -työnkulku, palautusohje, CI sekä olemassa olevat tietoturvaregressiot löytyvät. `/api/health` raportoi tietokannan ja Stripe-konfiguraation tilaa. | Tuotantoarkiston eristetty palautuskoe, tuotannon mittaristo, jatkuva synteettinen valvonta ja julkaisun palautuksen harjoitus. Paikallinen testiajo ei käytä tuotannon tunnuksia. |
| 91–94 | `bot-remediations.mjs`, `answer-smoke-tests.mjs` ja `bot-retest-comparison.mjs` luokittelevat syitä ja vertaavat enintään 18 tuontikohtaista kysymystä per ajo. Tämän kierroksen korjaukset vahvistavat lähde- ja luvuntarkistuksia. | Riippumaton vertailuaineisto, ihmisen tarkistama vastausoikeellisuus sekä palaute- ja laadunseurantapolku. |
| 95–100 | Dashboardissa on keskustelujen, liidien ja puuttuvien vastausten näkymiä. Etusivu ja ensimmäisen osapuolen assistentti testattiin paikallisesti. | Tapahtumakohtainen liiketoimintamittaus, koko asiakaspolun testi eristetyssä ympäristössä, ominaisuuskohtainen käytettävyys- ja käyttöoikeusmatriisi, kilpailijavertailu ja käytössä olevien reittien inventaario ennen poistoja. |

## Mittaus ja palautus

- Lähtötason testiajo Node 24.19.0 -ympäristössä läpäisi 390 testiä. Muutosten jälkeen kaikki 390 testiä ja syntaksitarkistukset läpäistiin.
- Chromium ja WebKit läpäisivät 30 selain-, kieli- ja näyttökokoyhdistelmää (375, 390, 430, 768 ja 1440 px, FI/SV/EN). Tarkistettiin korttien rajat, sivun vaakavieritys, kiinnitetty header, tuote-esimerkkien nimet, valikon avaus ja sulkeminen, etusivun kielenvaihto, linkit ja reduced motion. Molemmilla selaimilla sivuassistentti sai vastauksen paikallisesta tietokannasta. WebKit-ajo simuloi kosketusnäyttöä. Fyysistä iPhonea ei testattu.
- Chromiumin paikallinen suorituskykymittaus käytti viittä vuoroteltua ajoa versiota ja näyttökokoa kohti. Näytön leveydellä 390 px FCP:n mediaani oli vanhassa näkymässä 428 ms ja uudessa 348 ms. Vierityksen kehysvälin p95-mediaani oli 16,7 ms ja 16,8 ms. Leveydellä 1440 px vastaavat FCP-luvut olivat 704 ms ja 504 ms sekä kehysvälit 49,9 ms ja 50,0 ms. Mitattu työpöytäajo jäi alle 60 fps:n tavoitteen molemmilla versioilla. Otos on pieni ja jaetun pilviympäristön kuormitus vaikutti ajoihin.
- PostgreSQL 17.12 -koe käytti yhtä synteettistä käyttäjää, yritystä ja tietopohjariviä. Salatun arkiston palautuksen jälkeen tietosisältö ja vierasavainten määrä vastasivat lähdetietokantaa. Tuotannon arkistoja ja varmuuskopioinnin ajastusta ei testattu.
- V13:n 99 prosentin tavoitteita, palvelun p95-vastausaikaa tai kuukausittaista käytettävyyttä ei voi laskea tästä testiaineistosta. Testien määrä ei vastaa erillistä 2 000 kysymyksen benchmarkia.
- Palautusta varten palauta etusivu, sen asetukset ja sitä vastaavat testit yhdessä tähän raporttiin merkityn lähtöversion sisältöön. Vastausarvioinnin voi palauttaa siitä riippumatta palauttamalla `answer-fact-consistency.mjs`, `answer-smoke-tests.mjs`, `bot-remediations.mjs` ja niiden testit. Kumpikaan palautus ei vaadi tietokantamigraatiota.

Seuraava V13-toteutuskohta on poimia FI/SV/EN-kysymykset riippumattomaksi aineistoksi, määrittää odotettu vastaus ja lähde jokaiselle kysymykselle sekä mitata oikeellisuus ja viive ennen uusien päättely- tai tiedonhakustrategioiden käyttöönottoa.

## Nykyinen tuotantopohja

Yllä oleva etusivutyö peruttiin commitissa `8986a10`. Tuotantohaara käyttää palautettua etusivua. Uusi V13-työ koskee bottia ja järjestelmän luotettavuutta. Nykyisestä koodista löytyvät aiemmasta auditista puuttuneet hybridimallin yhteys ja valvonta, tietojen päivittämisen hallintapaneeli, palautereitti, vastausten arviointi sekä ajettava tuotannon savutesti. Niiden olemassaolo on lähtötason havainto. Täysin varmennetut alavaatimukset ja avoimet testit ovat tiedostossa `RESPONDO_V13_TASKS.md`.
