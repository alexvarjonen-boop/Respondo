# Monikielinen haku ja lähdevarmennus

Työ on haarassa `feature/multilingual-retrieval`. Lähtörevision `f5db4bb` chat käytti sääntöpohjaista hakua, palvelu- ja tuotevastauksia, suojattua HTTP-crawleria, hyväksyttyjä PostgreSQL-tietorivejä ja nykyistä maksutonta verkkokäännöstä. Repositoriossa ei ollut Ollama-integraatiota eikä vektori-indeksiä. Demo- ja tuotantoreittien kieli- ja yritysrajaukset toimivat myös vanhalla hakupolulla.

## Liput

| Lippu | Arvon `1` vaikutus |
| --- | --- |
| `RESPONDO_MULTILINGUAL_RETRIEVAL` | BM25, paikalliset käsite- ja merkkijonovektorit sekä RRF. Kyselyn haku käyttää paikallisia signaaleja. Aiempi maksuton käännös voi edelleen täydentää vastauskieltä. |
| `RESPONDO_FACT_GATE` | Lähdetunnisteiden, linkkien ja tunnistettavien kriittisten arvojen tarkistus. Ristiriitainen saman tuotesivun hinta, tunnistettu ohjeteksti ja vanhentunut tuoreusmerkinnällä varustettu muuttuva tieto johtavat varovaisempaan vastaukseen. Toistopyyntö hakee asian nykyisistä lähteistä. |
| `RESPONDO_CRAWL_METADATA` | JSON-LD-yhteystiedot ja aukioloajat sekä lähdekielen ja tietotyypin tallennus. Vanhentuneet strukturoidut tarjoushinnat ja sekoitetut valuutat jätetään pois hinnan laskennasta. |
| `RESPONDO_BGE_M3` | Valinnainen BGE-M3-uudelleenjärjestely enintään 12 ehdokkaalle. Edellyttää hakulippua, paikallista Ollamaa ja paikallisesti ladattua `bge-m3`-mallia. |

Yritys valitaan nykyisissä reiteissä palvelinpuolella. Uusi haku käyttää vain vastaukseen saatua hyväksyttyä tietoa. Mallille lähetetään vain kysely ja kyseisen yrityksen shortlist. Sillan yhteys on kiinteästi IPv4-loopbackissa. `RESPONDO_OLLAMA_PORT` muuttaa porttia, oletus on `11434`. Yksi mallipyyntö voi olla käynnissä ja kaksi odottaa. Yhteyskatko, virheellinen vastaus, täysi jono ja aikakatkaisu palauttavat paikallisen hakujärjestyksen. Vastausten tekstiä ei generoida BGE-M3:lla.

Crawler pysyy HTTP-pohjaisena. Nykyiset uudelleenohjausten ja DNS:n tarkistukset säilyvät. IPv6-osoitteista tarkistetaan julkinen osoiteavaruus, URL-tunnuksia sisältävät pyynnöt torjutaan ja parseri säilyttää otsikkopolun. Sivujen JavaScriptiä ei suoriteta. Hyväksytty tietokanta pysyy käytössä uuden tuonnin valmistelun ajan, ja hyväksyntä kirjoitetaan transaktiossa. Hakukorpuksen alkiot luetaan hyväksytyistä riveistä. Erillistä pysyvää vektori-indeksiä ei rakenneta. BGE-välimuisti on rajattu kahdeksaan sisältö- ja yritysavaimeen. Muutettu sisältö tuottaa uuden avaimen ja käyttämättömät avaimet poistuvat välimuistin täyttyessä.

Faktaportti tarkistaa tunnistettuja arvoja ja lähteitä. Se ei päättele vapaamuotoisen tekstin jokaista väitettä eikä ratkaise kaikkia eri sivujen välisiä semanttisia ristiriitoja. Paikallinen vastausten kääntö kattaa rajattuja aukioloaika-, toimitus-, takuu-, hinta-, maksu- ja palautuslauseita. Muu sisältö voi edellyttää käännöksen tai ohjauksen ihmiselle. Vanhentumissääntö käyttää 180 päivää ja koskee verkkotuonnin muuttuvia faktoja, joilla on täytetty tietotyyppi ja tarkistusaika.

## Käyttöönotto ja palautus

1. Aja `npm run check` ja `npm test` stagingissa. Aja testit myös kolmella ensimmäisellä lipulla. Pidä BGE-lippu pois päältä vertailun oletusajossa.
2. Anna sovelluksen normaalin käynnistyksen lisätä nullable-sarakkeet `source_language` ja `fact_kind`. Säilytä nykyiset hyväksytyt rivit. Uusi verkkotuonti tuottaa metatiedot, jotka tallentuvat hyväksynnän yhteydessä.
3. Mittaa valituilla yritysaineistoilla. Testaa BGE erikseen kohdelaitteessa. Pidä Ollama loopbackissa ja mallien samanaikainen lataus yhdessä mallissa esimerkiksi asetuksella `OLLAMA_MAX_LOADED_MODELS=1`.
4. Aja valinnainen BGE-M3 aina samalla koneella kuin Respondo. Käynnistä Ollama esimerkiksi komennolla `OLLAMA_HOST=127.0.0.1:11434 OLLAMA_MAX_LOADED_MODELS=1 OLLAMA_NUM_PARALLEL=1 ollama serve` ja lataa malli komennolla `ollama pull bge-m3`.
5. Palauta vanha haku ja vastauspolku asettamalla liput nollaan ja käynnistämällä sovellus uudelleen. Uudet nullable-sarakkeet voivat jäädä tietokantaan. Aiemman sovellusrevision voi palauttaa ilman indeksin uudelleenrakennusta. Tuonnilla korvattujen tietorivien palautus tarvitaan vain, jos halutaan palauttaa myös aiempi tietosisältö.

## Vertailuajot

- `node benchmarks/multilingual.mjs` ajaa 300 kysymystä, 100 kustakin kielestä, kuuden kyselyn erissä. Vertailu käyttää samoja kiinteitä yritys- ja kysymysaineistoja. Käännöspalvelu on simuloidusti poissa käytöstä.
- `node benchmarks/multilingual.mjs /polku/lähtörevision/server.mjs before` ajaa lähtörevision samalla aineistolla.
- `node benchmarks/bge-m3.mjs` mittaa paikallisesta Ollama-runnerista saatavia BGE-M3-vektoreita. Runnerin oletusportti on `11435`. Mittaus erottaa koko testikorpuksen vektorihaun ja shortlistin uudelleenjärjestelyn.
- `node benchmarks/qwen3-baseline.mjs` testaa Qwen3 4B:n rajattua kontekstia ja lyhyttä vastausta yhdeksällä kysymyksellä. Runnerin oletusportti on `11436`.
- `tests/multilingual-upgrade.test.mjs` testaa muun muassa jonoa ja yhteyskatkoa paikallisella HTTP-palvelimella sekä yritysrajausta, ristiin meneviä hintatietoja, virheellisiä linkkejä ja crawleria.

Solmupaketteja ei lisätty. Mallirekisterin BGE-M3-lisenssi on MIT ja Qwen3 4B:n lisenssi Apache 2.0. Ollama on MIT-lisensoitu. Mallit ladataan tarvittaessa erikseen.

## Paikallinen mallikoe

Ollama-runnerin versio oli 0.6.8. Runnerit sidottiin loopbackiin ja ajettiin peräkkäin. Testikone oli Intel Xeon Platinum 8573C, ja siinä oli kolme näkyvää virtuaaliydintä, kahden ytimen CPU-kiintiö ja 9,7 GiB RAM. Tulokset koskevat tätä konetta.

BGE-M3:n alkuperäisessä 234 kysymyksen vertailussa pelkkä vektorihaku koko testikorpuksesta löysi oikean lähteen 233 tapauksessa. Saman ajon avainsanahaku löysi 145 ja kevyt hybridi 167. BGE-M3:lla uudelleenjärjestetty shortlist löysi 167. Koko korpuksen MRR@5 oli 0,974 BGE-M3:lla, 0,596 vanhalla haulla ja 0,697 hybridillä. Koko korpuksen vektorit laskettiin tässä kokeessa etukäteen vain benchmarkia varten. Malli käytti enimmillään noin 1 382 MiB RAM. Yhden kyselyn vektorointiajat olivat p50 1,69 s, p95 3,30 s ja p99 3,95 s. Suorituskyky ja shortlistin tulos puoltavat oletusasetusta ilman BGE-M3:ta.

Mallilisenssit löytyvät mallien omilta sivuilta. [BGE-M3](https://huggingface.co/BAAI/bge-m3) · [Qwen3 4B](https://huggingface.co/Qwen/Qwen3-4B) · [Ollama](https://github.com/ollama/ollama/blob/main/LICENSE)

## Sovelluksen regressiot

Lähtörevision regressioajo läpäisi 390 testiä. Päivitetty regressioajo läpäisi 398 testiä oletusasetuksilla ja 398 testiä haku-, faktaportti- ja crawler-lipuilla. Uuden mallin valinnainen silta testattiin HTTP-testipalvelimella, ja mallien suorituskyky mitattiin erillisillä loopback-runnereilla.

| Mittari | Lähtörevisio | Päivitys ilman BGE-M3:a |
| --- | ---: | ---: |
| Faktatarkkuus ja oikea kieli, suomi | 48/100 | 74/100 |
| Faktatarkkuus ja oikea kieli, ruotsi | 46/100 | 62/100 |
| Faktatarkkuus ja oikea kieli, englanti | 46/100 | 64/100 |
| Recall@5 | 145/234 | 186/234 |
| MRR@5 | 0,596 | 0,778 |
| Oikea kieli, tapauskohtainen kielivihje | 270/300 | 299/300 |
| Oikeiden lähteiden osuus lähteellisistä vastauksista | 146/160 | 155/165 |
| Oikea tuotelinkki odotetuissa tapauksissa | 73/75 | 72/75 |
| Jatkokysymykset | 18/18 | 18/18 |
| Oikea fallback | 29/45 | 45/45 |
| Käsittelemättömät virheet kuuden kyselyn erissä | 0/300 | 0/300 |

Oikea vastaus edellyttää odotettua faktaa tai odotettua fallbackia. Lähteellinen vastaus tarkistetaan tapauskohtaista lähdetunnistetta vasten. Tuotelinkkien nimittäjä sisältää tapaukset, joissa linkki odotettiin, myös puuttuneen linkin. Recall ja MRR lasketaan kysymyksistä, joilla on nimetty odotettu hakutulos ja joihin ei liity keskusteluhistoriaa. Odotettu kieli toimii samana käyttöliittymän kielivihjeenä molemmissa ajoissa.

Faktatarkkuus, Recall@5, vastauskieli ja tuotelinkit jäivät hyväksymisrajoista. Haastavia tapauksia olivat ruotsinkielinen yhdyssanavirhe sekä vapaamuotoiset palvelukuvaukset ja muut lähdetekstit, joita paikalliset vastausmallipohjat eivät kata. Hyväksymispäätös vaatii myös aidon yritysaineiston, kohdelaitteen ja tietokantaan kytketyn staging-ajon.

Erillisellä paikallisella PostgreSQL 18.4 -kannalla ajettiin lähtöskeema ja päivitetyn palvelimen käynnistysmigraatio. HTTP-kokeessa käytettiin kahta yritystä, hyväksyttiin sama verkkofakta kahdesti ja tarkistettiin muuttunut vastaus sekä metadata. Julkinen widget palautti oikean yrityksen tiedot myös silloin, kun Ollama-sillan kohdeportissa ei ollut palvelua.

Qwen3 4B -vertailussa käytettiin 1 024 tokenin konteksti-ikkunaa, yhden hyväksytyn rivin lähdekatkelmaa ja enintään 36 tokenin tulostusasetusta. Kaikki yhdeksän pyyntöä päätyivät 60 sekunnin aikakatkaisuun. Malliprosessin huippumuisti oli noin 2 638 MiB. Ajosta ei saatu arvioitavia vastauksia. Qwen säilyy erillisenä vertailukokeena.

## Sovelluksen suorituskyky ilman mallia

Kolmen peräkkäisen ennen–jälkeen-parin mittareista raportoidaan mediaani. Kukin ajo käynnistyi uudessa Node-prosessissa. Mittaus kattaa haun ja vastauksen muodostuksen kuuden kyselyn erissä ja simuloi ulkoisen käännöksen välitöntä yhteysvirhettä.

| Mittari | Lähtörevisio | Päivitys |
| --- | ---: | ---: |
| p50 | 21,45 ms | 21,90 ms |
| p95 | 46,76 ms | 48,19 ms |
| p99 | 55,78 ms | 57,43 ms |
| Prosessin CPU-aika / 300 kysymystä | 1,747 s | 1,766 s |
| Prosessin huippu-RSS | 103,6 MiB | 105,3 MiB |

Päivityksen 100 tapausta jäi oikean vastauksen kriteeristä. Niihin sisältyi 29 korjaus- tai puhdistuspalvelukysymystä, 14 maksutapakysymystä ja 13 seurantakysymystä. Ajo tulostaa jokaisen epäonnistuneen tapauksen kysymyksen, vastauksen ja lähdetunnisteet. Odotettua fallbackia vaativat 45 tapausta läpäisivät tarkistukset.
