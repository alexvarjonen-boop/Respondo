# Respondo AI — toteutus- ja hyväksyntäseuranta

Tilanne 1.12.2026. Julkaisupohja on Railwayn käyttämä commit `55f17f9` haarassa `feature/ollama-stable-release`. Toteutustyö kohdistui julkiseen etusivuun. Seuranta perustuu tuotantohaaran koodiin, testisarjaan, julkisiin hintoihin ja Railwayn tilatietoon. Asiakasdataa tai maksuliikennettä sisältävien tuotantojärjestelmien kattavaa auditointia ei tehty.

## Etusivu

- Selainmockup, kerroksittaiset kortit, vieritykseen sidottu keskustelu varausnäkymineen sekä kolme esimerkkiä liideistä, ihmisen työvuorosta ja verkkokaupasta.
- FI/SV/EN-tekstit, englanti oletuksena, näppäimistöllä toimivat CTA:t sekä reduced motion. Suomalaisen asiakasbotin nimi esimerkeissä on **Yrityksesi**. Ensisijainen sivuassistentti on **Respondo AI**.
- Kokeilu ohjaa nykyiseen tilauslomakkeeseen ja demopyyntö nykyiseen demopyyntölomakkeeseen. Kokeile bottia -linkki poistui etusivulta ja sivuassistentin oikopolusta. Erillinen demo- ja testireitti on edelleen käytettävissä.
- Tuotantohaaran hinta on 250 €/kk ja valinnainen käyttöönotto 200 €. Seitsemän päivän kokeilu koskee uusia tilauksia. Aiemman käyttöönottotilauksen alkamattoman kokeilun pituus pysyy kolmena päivänä, jos se tilattiin ennen viikon kokeilua.
- Sisältö ja hinnan yhteenveto tulevat HTML:ään palvelimelta. Olemassa olevat canonical-, hreflang- ja schema-mekanismit palvelevat uuden sisällön yhteydessä. Sivun peittävä aiempi logoanimaatio poistui julkisesta HTML-kuoresta.

## Kuusi järjestelmää

| Järjestelmä | Nykyinen näyttö ja hyväksynnän tila |
| --- | --- |
| Intelligence Engine | Hakua, intenttiä, lähteistettyä päätöksentekoa, konfliktitarkistuksia ja tenant-kohtaista hybridi-AI:ta on olemassa. Päästä päähän -laatu ja oikean mallin käyttö avoimia. |
| AutoLearn | Verkkosivupäivitys ja varmennettujen lähteiden muutosten katselmointi löytyvät. Aito yrityskohtainen muutos–hyväksyntä–uudelleentestausketju avoin. |
| Quality Center | Laadun, korjausten, regressioiden ja ajoitettujen tarkistusten moduulit löytyvät. Edustava tuotantodata ja pitkä seuranta avoimia. |
| AI Actions | Natiivioperaatiot, hyväksynnät ja CRM-outbox löytyvät. Visuaalisen yleiskäyttöisen no-code-ketjun tuotantohyväksyntä avoin. |
| Sales Intelligence | Liidien pisteytys, analytiikka ja myyntinäyttö löytyvät. Todellinen attribuoitu myynnin arvo avoin. |
| Omnichannel | Natiivi inbox, kanavavastaanotto ja sähköpostisovittimet löytyvät. Yhdistetyn käytön hyväksyntä ulkoisten kanavien oikeilla tileillä avoin. |

## 100 kehityskohtaa

**H** = toteutuksen ja/tai testin näyttö repo- tai rajoitetussa testitasossa. **O** = osa toteutuksesta löytyi, hyväksyntä avoin. **A** = hyväksyntänäyttö puuttuu. H kuvaa havaintoa ja tuotantohyväksyntä edellyttää erillistä todentamista.

| # | Kehityskohta | Tila | Näyttö tai avoin hyväksyntä |
| --: | --- | :---: | --- |
| 1 | Suomen murteiden ja puhekielen ymmärtäminen | O | Keskustelumoottorissa on puhekielen ja taivutusten normalisointia. Murrekattavuus on avoin. |
| 2 | Luonnollinen suomen-, ruotsin- ja englanninkielinen keskustelu | H | FI/SV/EN-keskustelutestit ja etusivuassistentin hintakysymykset. Pitkän luonnollisen keskustelun yleistä laatua ei mitattu. |
| 3 | Kirjoitusvirheiden tunnistaminen | H | Mainio-auditin 300 synteettistä kirjoitusvirhettä ja yleiset kirjoitusvirheregressiot. |
| 4 | Lyhenteiden ymmärtäminen | O | Intentin normalisointi kattaa valikoituja lyhenteitä. Kattavuusmittaus avoin. |
| 5 | Keskustelumuisti ja asiayhteyden säilyttäminen | H | Keskusteluhistoria ja jatkokysymysregressiot. |
| 6 | Moniosaisten kysymysten käsittely | H | splitIndependentCustomerQuestions sekä yhdistettyjen ja osittain ratkaistujen kysymysten regressiot. |
| 7 | Asiakkaan todellisen tarkoituksen tunnistaminen | H | Intenttireititys ja conversational-ai.mjs. Asiakaskohtainen osumatarkkuus avoin. |
| 8 | Automaattiset tarkentavat kysymykset | H | product-budget.mjs ja epäselvien tuote-, palvelu- ja hintakysymysten tarkennukset. |
| 9 | Asiakasyrityskohtainen persoonallisuus | O | Yrityskohtainen brändi ja tervehdys löytyvät. Persoonallisuuden vaikutusta loppuvastaukseen ei todennettu. |
| 10 | Asiakkaan tunnetilan huomioiminen vastaustyylissä | A | Tunnetilan tunnistuksen ja vastaustyylin hyväksyntätulos puuttuu. |
| 11 | Älykäs AI-mallien valinta | H | Yrityskohtainen hybridikäytäntö ja local-ai-bridge.mjs. Oikean Macin läpimeno avoin. |
| 12 | Useiden tietolähteiden yhdistäminen | H | Verkkosivu-, hyväksytty tietopohja- ja dokumenttilähteitä yhdistelevä polku sekä lähderegessioita. |
| 13 | Ristiriitaisten tietojen tunnistaminen | H | answer-fact-consistency.mjs ja ristiriitaisten lähteiden regressiot. |
| 14 | Vastausten automaattinen faktantarkistus | O | Lähteiden, numeroväitteiden ja mallivastausten tarkistuksia. Kattavan faktantarkistuksen mittaus avoin. |
| 15 | Henkilökohtaiset ja perustellut tuotesuositukset | H | Tuotetietoon ja budjettiin perustuvia ehdotuksia ja edustavat fixture-testit. Vertailukelpoinen myyntivaikutus avoin. |
| 16 | Koko verkkosivuston syväanalyysi | O | website-knowledge.mjs ja erillinen live-audit-komento. Suurten verkkokauppojen kattavuusmittaus avoin. |
| 17 | Sivustokarttojen automaattinen tunnistus | H | website-crawl-discovery.mjs ja sitemap-fixturet. |
| 18 | JavaScript-pohjaisten sivustojen lukeminen | O | Tuonti erottaa rakenteista dataa ja käyttää rajattuja vaihtoehtoisia polkuja. JS-renderöityjen sivustojen kattavuus avoin. |
| 19 | PDF-tiedostojen analysointi | H | web-document-import.mjs ja PDF-parseri. Tuotannon tiedostokorpusta ei ajettu. |
| 20 | Taulukoiden ymmärtäminen | O | Rakenteista sisältöä ja taulukkotietoa poimitaan. Monimutkaisten taulukoiden kattavuus avoin. |
| 21 | Tuotevarianttien tunnistaminen | H | Tuotevarianttien poiminta ja variantti- sekä väriregressiot. |
| 22 | Hintojen automaattinen päivittäminen | O | Lähdepäivityksen hyväksyntä ja hintalähdesuojat löytyvät. Automaattisen hintapäivityksen liveketju avoin. |
| 23 | Varastosaldojen synkronointi saatavilla olevista lähteistä | O | Saatavuuslähteitä ja tilaushakuja löytyi. Jatkuvaa varastosynkronointia ei varmennettu. |
| 24 | Tarjousten voimassaolon tunnistaminen | A | Tarjousten voimassaolon yleinen ajallinen hyväksyntätesti avoin. |
| 25 | Yhteystietojen oikeellisuuden varmistaminen | H | Yhteystietojen lähde- ja etusijaregressiot. Ulkoinen tavoitettavuus ei sisälly testiin. |
| 26 | Aukioloaikojen poikkeusten tunnistaminen | H | branch-hours.mjs ja branch-exceptions.mjs. Kalenteripoikkeamilla on rajattuja toiminnallisia testejä. |
| 27 | Muuttuneiden sivujen automaattinen uudelleenluku | H | Automaattisen verkkosivupäivityksen palvelinkoodi ja website-refresh-source-protection -testit. |
| 28 | Poistuneiden tietojen poistaminen tietokannasta | O | Muutoskatselmointi ja lähdesuojaus löytyvät. Poistojen päästä päähän -testi avoin. |
| 29 | Jokaisen faktan lähdeosoite | H | Lähdetunnisteet ja lähdeosoitteet testivastauksissa. Kattavuus kaikkien väitetyyppien läpi avoin. |
| 30 | Vanhentuneiden ja epävarmojen tietojen tunnistaminen | O | Epävarman ja ristiriitaisen tiedon torjunta löytyy. Vanhentumiskriteerien kattavuus avoin. |
| 31 | Automaattinen kysymysgeneraattori | H | answer-smoke-tests.mjs ja testikysymysten generointi. |
| 32 | Asiakasyrityskohtaiset keskustelutestit | H | Yritystietoon sidotut tuonnin validointitestit ja vertailut. |
| 33 | Monikieliset regressiotestit | H | FI/SV/EN-regressiot olemassa olevassa testisarjassa. |
| 34 | Hintavastausten tarkistus | H | Hintavastausten lähdetestaus ja numeeristen ristiriitojen tunnistus. |
| 35 | Linkkien toimivuuden tarkistus | O | Tuotelinkin validointi ja regressiot. Kaikkien tuotantotuotteiden tavoitettavuus avoin. |
| 36 | Keksittyjen faktojen tunnistaminen | H | Tuntemattoman lähteen ja tekaistujen väitteiden torjunnan testit. |
| 37 | Virheellisten vastausten automaattinen raportointi | O | Laatutulokset ja bot-remediations. Raportoinnin tuotantoketju avoin. |
| 38 | Hyväksyttyjen korjausten oppiminen | O | Hyväksyntä- ja korjauspolku löytyvät. Omistajan hyväksymä tuotantokierros avoin. |
| 39 | Epäonnistuneiden tuotantojulkaisujen estäminen | O | GitHub CI ja Railwayn healthcheck löytyvät. Tuotantoporttien peittoa kaikille julkaisupoluille ei todennettu. |
| 40 | Asiakaskohtainen tekoälyn laatupisteytys | H | respondo-quality-center.mjs ja analyysitestit. Aidon asiakasaineiston laatupisteet avoimia. |
| 41 | Interaktiiviset tuotekortit | H | Tuotekortti- ja linkkiregressiot. |
| 42 | Tuotekuvat keskustelussa | H | Tuotekorttien kuvat ja puuttuvan kuvan käsittely fixture-tasolla. |
| 43 | Suorat ja toimivat tuotelinkit | H | Varmennettujen tuoteosoitteiden kohdistus. Viallisten live-linkkien määrää ei mitattu. |
| 44 | Tuotevertailut | O | Tuotevertailun aineistotukea havaittu. Vertailun koko käyttöpolku avoin. |
| 45 | Budjettikohtaiset suositukset | H | product-budget.mjs ja budjettifixturet. |
| 46 | Koko- ja varianttisuositukset | H | Koko- ja varianttikysymysten regressioita. Henkilökohtaisen sopivuuden testi avoin. |
| 47 | Täydentävien tuotteiden suosittelu | A | Täydentävien tuotteiden itsenäinen hyväksyntätulos puuttuu. |
| 48 | Ostoskoriin lisääminen chatbotista | O | Osto-ohjauksessa on todennettu tuoteosoite. Ostoskorin turvallista mutaatiota ei varmennettu. |
| 49 | Tilausseuranta turvallisesti tunnistautuneelle asiakkaalle | O | Shopify/WooCommerce-tilaushakukoodi. Tunnistetun oikean asiakkaan end-to-end-polku avoin. |
| 50 | Palautusprosessien automatisointi | O | Palautuskysymyksiin on vastauksia. Palautuksen automatisoitua käsittelyä ei varmennettu. |
| 51 | Liidien automaattinen pisteytys | H | lead-priority.mjs pisteyttää liidejä testifixtureilla. |
| 52 | Ostoaikeiden tunnistaminen | H | Intentti ja lead-qualification.mjs. Tuotannon luokittelutarkkuus avoin. |
| 53 | Älykkäät tarjouspyynnöt | H | Tarjouspyyntöjen keruu ja tarjousluonnoksen hyväksyntälogiikka. Tositapaus avoin. |
| 54 | Asiakkaan tarpeiden kartoitus | H | lead-qualification.mjs ja toimialakohtaiset tarvekartoitukset. |
| 55 | Automaattiset hinta-arviot yrityksen hyväksymillä säännöillä | H | Toimialasäännöt ja hyväksyttyihin hintoihin perustuvat arviot testiaineistossa. |
| 56 | Varausten tekeminen keskustelussa | H | native-calendar.mjs ja varauskonversioiden regressiot. Palvelukohtainen livevaraus avoin. |
| 57 | Vapaiden aikojen ehdottaminen | H | Vaihtoehtoisten aikojen fixture-testit. |
| 58 | Myyntikeskustelujen yhteenvedot | O | handoff-brief.mjs ja liidiyhteenvetoja. Myyntiyhteenvedon laajaa arviointia ei tehty. |
| 59 | Konversioiden seuranta | H | lead-analytics.mjs ja native-booking-conversions-quality -testit. |
| 60 | Chatbotin tuottaman myynnin mittaaminen | O | respondo-sales-evidence.mjs. Myynnin attribuutiota ja euromääräistä vaikutusta ei varmennettu. |
| 61 | Reaaliaikainen tilannekuva | O | Natiivi- ja dashboard-näkymät löytyvät. Reaaliaikaisuuden viivettä ei mitattu. |
| 62 | Keskustelujen haku ja suodatus | O | Keskustelu- ja inbox-näkymät löytyvät. Kaikkien hakusuodattimien hyväksyntä avoin. |
| 63 | Yleisimmät asiakaskysymykset | O | Laatunäkymissä on kysymys- ja konversioaineistoa. Yleisimpien kysymysten laskenta avoin. |
| 64 | Vastaamatta jääneet kysymykset | H | Vastaamattomien kysymysten tietopohja- ja dashboard-polku. |
| 65 | Automaattiset kehitysehdotukset | H | Automaattiset bot-remediations- ja quality-source-repair-ehdotukset. |
| 66 | Arvioidut säästetyt työtunnit | A | Säästetyn työn laskennan kaavan ja käyttöliittymän hyväksyntä puuttuu. |
| 67 | Asiakastyytyväisyystilastot | O | conversation-feedback.mjs. Asiakastyytyväisyyden koonti ja edustava käyttöaste avoinna. |
| 68 | Henkilöstön suorituskykymittarit | A | Agenttikohtaisten suorituskykymittareiden hyväksyntä puuttuu. |
| 69 | Automaattiset viikkoraportit | O | respondo-scheduled-quality.mjs. Viikkoraportin toimitusta ei varmennettu. |
| 70 | Muokattavat raporttinäkymät | A | Muokattavan raporttinäkymän hyväksyntä puuttuu. |
| 71 | Välitön visuaalinen reagointi | H | Etusivuassistentin avaus ja vastaus havaittu selaimessa. Tenant-widgetin yleistä reagointiviivettä ei mitattu. |
| 72 | Sulava vastausten tekstivirta | O | Vastausten tilat ja esitys löytyvät. Token-virtauksen päästä päähän -testi avoin. |
| 73 | Keskustelun jatkaminen sivulta toiselle | O | Widgetin keskustelutilaa säilytetään. Sivurajat ja usean välilehden jatkuvuus avoimia. |
| 74 | Älykkäät jatkokysymykset | H | Keskustelumoottorin ja tuotejatkokysymysten regressiot. |
| 75 | Kuvien lähettäminen chatbotille ja niiden analysointi | O | Chat-kuvien OCR ja objektimoduulit. Oikean mallin tai tuotantokuvien läpimeno avoin. |
| 76 | Puheentunnistus tuetuilla laitteilla | H | voice-input -testit tuetuilla Web Speech -rajapinnoilla. Fyysistä mikrofonia ei testattu. |
| 77 | Vastausten lukeminen ääneen | O | Puheen käyttöliittymät löytyvät. Vastausten ääneenluvun laitehyväksyntä avoin. |
| 78 | Saavutettavuus ja näppäimistötuki | H | Widgetin näppäimistötestit ja etusivun reduced motion -toteutus. Täysi WCAG-auditointi avoin. |
| 79 | Brändikohtainen ulkoasu | H | Widgetin värit, logo ja launcher-brändin regressiot. Uusi etusivun esimerkkibotti lokalisoitu. |
| 80 | Saumaton siirtyminen ihmisasiakaspalvelijalle | H | Siirto asiakaspalvelijalle on esillä koodissa, inboxissa ja demoissa. Oikean agentin vuoroa ei testattu. |
| 81 | Google Calendar | O | Kalenterisovitin ja natiivin kalenterin testit. Google-tilin OAuth-läpimeno avoin. |
| 82 | Microsoft Outlook Calendar | O | Outlookin kalenteri- ja Microsoft-polkujen koodia. Oikean tilin tapahtumasynkronointi avoin. |
| 83 | Gmail | O | Sähköpostisovittimet ja käyttöönottovalmiuden portit. Gmail-tilin lukeminen ja lähetys avoimia. |
| 84 | Outlook Mail | O | microsoft-outlook-production.md ja valmiusportit. Oikean Microsoft-tilin käyttö avoin. |
| 85 | WooCommerce | O | WooCommerce-tilaushaku ja kauppa-asetuksia. Oikea kauppa puuttuu hyväksynnästä. |
| 86 | Shopify | O | Shopify-tilaushaku ja tuotteiden tuonti. Oikea kauppa puuttuu hyväksynnästä. |
| 87 | Telegram | A | Telegram-yhteyden vahvistettua hyväksyntätulosta ei löytynyt. |
| 88 | Slack | O | CRM- ja webhook-polut löytyvät. Natiivin Slack-yhteyden käyttöä ei varmennettu. |
| 89 | Google Sheets | O | Dokumentti- ja CRM-tuonti löytyvät. Suoran Google Sheets -synkronoinnin käyttöönotto avoin. |
| 90 | Respondon oma webhook- ja REST API -järjestelmä | H | Webhook- ja REST-reittejä sekä webhook- ja käyttöoikeusregressioita. Ulkoisen vastaanottajan liveketju avoin. |
| 91 | Asiakasyrityskohtaisen dataeristyksen jatkuva testaus | O | Tenant-rajauksen ja RLS:n testejä. Tuotantodatan jatkuva eristyksen varmistus avoin. |
| 92 | Henkilötietojen automaattinen suodatus | O | Tietosuoja- ja käyttöoikeusrajoituksia. Automaattisen PII-suodattimen kattavuus avoin. |
| 93 | Prompt injection -suojaus | H | knowledge-injection-guard.mjs ja regressiot luotetun tiedon rajaukselle. |
| 94 | Kattavat tapahtuma- ja käyttöoikeuslokit | O | Auditointi- ja integraatiolokeja. Kattavuus jokaiselle tapahtuma- ja käyttöoikeustyypille avoin. |
| 95 | GDPR:n mukainen tietojen vienti ja poistaminen | O | Tilin poistopolku ja testejä. Tietojen viennin, poistojen ja säilytysaikojen liveketju avoin. |
| 96 | Rinnakkaisten AI-tehtävien hallinta | H | Yrityskohtainen hybridikäytäntö ja jonottamaton sisäänotto löytyvät. Rinnakkaiskuorman hyväksyntä avoin. |
| 97 | Asiakasyrityskohtainen älykäs välimuisti | O | native-ops-cache ja käyttörajauksia. Yleisen vastausvälimuistin tenant-eristyksen mittaus avoin. |
| 98 | Nopeat vastaukset ilman kielimallia yksinkertaisissa kysymyksissä | H | Deterministinen FAQ-polku. Etusivun hinnan vastaus onnistui ilman mallia. |
| 99 | Automaattinen varajärjestelmä ja kuormanhallinta | O | Paikallisen AI:n varareitit ja budjetit löytyvät. Mac sammutettuna -koe ja kuormarajat avoimia. |
| 100 | Palvelinten ja AI-mallien reaaliaikainen toimintavalvonta | O | Railway-healthcheck ja luotettavuusnäkymä. Mallin aito synteettinen koekutsu ja pitkä seuranta avoimia. |

## Kilpailijoiden julkiset hinnat

| Palvelu | Julkinen hinnoitteluhavainto |
| --- | --- |
| Intercom Fin | 0,99 USD per Fin-tulos chatissa ja sähköpostissa. Helpdeskin käyttäjäpaikat hinnoitellaan erikseen. [Intercom](https://www.intercom.com/help/en/articles/9061614-fin-and-intercom-plans-explained) |
| Zendesk | Support-hinnoittelu alkaen 19 USD/kk. AI-käyttöä mitataan automatisoiduilla ratkaisuilla. [Zendesk](https://www.zendesk.com/pricing/) |
| Tidio Lyro | Julkisessa hinnastossa 50 kertaluonteista Lyro-keskustelua kokeiluun. Maksulliset vaihtoehdot riippuvat keskustelumäärästä. [Tidio](https://www.tidio.com/pricing/) |
| Gorgias AI Agent | Useimmissa paketeissa 0,90 USD per ratkaistu vuorovaikutus. Helpdesk hinnoitellaan erikseen. [Gorgias](https://www.gorgias.com/blog/ai-agent-pricing) |
| Giosg | Yrityskohtainen tarjous, ei julkista vertailuhintaa. AI, chat, WhatsApp ja puhelin samalla alustalla. [Giosg](https://www.giosg.com/en/pricing) |
| Leadoo | Tarjous per domain. Engage listaa 250 AI-keskustelua kuukaudessa ja kolme chat-agenttia. [Leadoo](https://leadoo.com/pricing/) |
| Serviceform | Kansainvälinen sivu ohjaa pyytämään tarjouksen ja listaa Mira AI -chatin. [Serviceform](https://www.serviceform.com/pricing/) |
| Respondo | 250 €/kk ja valinnainen 200 € käyttöönotto. [Respondo](https://respondoai.fi/hinnat) |

Vertailu koskee julkaistuja hintaperusteita. Yhteinen vastaustarkkuus-, viive-, käytettävyys- ja konversiomittaus puuttuu. Kokonaiskustannus riippuu muun muassa käyttövolyymista, kanavista ja valuutasta.

## Tuotantoympäristö ja avoimet hyväksynnät

- Molempien julkisten osoitteiden etusivu vastasi HTTP 200:lla. Tuotannon `/api/health` raportoi PostgreSQL-yhteyden toimivan ja Stripe-konfiguraation löytyvän. Etusivu julkaistiin Railwayn onnistuneessa versiossa `743bb8dc-7903-40b2-a193-4de3297686f7` (mergecommit `291d8cb`, PR #517). Edellinen julkaisu `d800e666-9616-43bc-a136-79d56f8f0c9e` oli palautettavissa.
- 100 kohdan kokonaisuus, kuormitustestit, tietoturvan riippumaton auditointi, live-integraatiot, tuotantoon sitomattoman Stripe-korttimaksun päästä päähän -testi, Macin Ollama-mallivastaus ja Mac sammutettuna -tilanne ovat avoimia. Julkinen healthcheck ei mittaa niitä.
- Uusia maksullisia palveluja, tuotantoresursseja tai riippuvuuksia ei lisätty. Palvelukohtaisten laskujen nykyinen summa jäi varmentamatta.

## Mitatut tulokset

- Etusivun julkaisu läpäisi 2 791 automaattista testiä sekä 14 synteettistä vastausvertailutapausta. Seitsemän päivän laskutusmuutos läpäisi 2 792 automaattista testiä ja saman 14 tapauksen vertailun. Tapausaineisto on synteettinen. Tulos ei osoita yleistä yli 99 %:n faktatarkkuutta.
- Chromium ja WebKit tarkistivat 375, 390, 430, 768 ja 1440 px:n leveydet sekä FI/SV/EN-kielivalinnat. iPhone 13 -emulaatio tarkisti pienen kosketusnäytön. Fyysisen iPhonen tarkistus jäi avoimeksi.
- Kolmen paikallisen Chromium-ajon mediaanissa ensimmäinen sisältö maalautui 1068 ms → 904 ms. Vierityksen ruutuvälin mediaani oli 16,7 ms molemmissa. P95-arvon mediaani oli 16,7 ms → 16,8 ms. Yhden uuden version sivulatauksen P95 oli 33,4 ms. Mittaus on paikallinen ja laitekohtainen.
- Synteettisen vastausvertailun latenssi ennen muutoksia oli P50 11,04 ms, P95 3026,16 ms. Seitsemän päivän muutoksen testissä luvut olivat P50 7,22 ms ja P95 3017,83 ms. Ajojen ulkoisten käännöspyyntöjen aikakatkaisut vaihtelivat, joten luvuista ei voi päätellä tuotantonopeuden muutosta.
- Erillisessä Stripe-testihiekkalaatikossa 250 € kuukausihinnan Checkout hyväksyi viikon kokeilun ja alkusumma oli 0 €. Stripe vahvisti seitsemän päivän normaalin kokeilun. Käyttöönottotilauksen laskutusvapautus antoi aiemmalle tilaukselle kolme ja uudelle seitsemän päivää. Uusintakutsu palautti saman päättymisajan. Testitilaukset peruttiin kokeilun kuluessa. Selaimessa suoritettua korttimaksua ja tuotannon asiakastilausketjua ei ajettu.
- Repon tietoturvaregressiot läpäisivät osana testisarjaa. Tuotantotietokannan tenant-eristyksen riippumaton auditointi ja 99,9 % käytettävyysmittaus ovat avoimia.
