# Respondo V13 · vastausten laadun ja keskustelun luotettavuus

Lähtökohtana on tuotantolähteen `8986a10` sisältö. Tämän työerän muutokset koskevat tuonnin laadunarviointia, upotettavan asiakaswidgetin virhetilannetta ja palautusohjetta.

| Kohta | Ongelma | Toteutus |
| --- | --- | --- |
| 59, 91–92 | Tuntematon lähdeviite saattoi jäädä piiloon tunnetun viitteen rinnalla. Tyhjä siirtovastaus saattoi läpäistä savutestin. | `answer-smoke-tests.mjs` ohjaa tapaukset tarkistettaviksi. `bot-remediations.mjs` liittää lähdevirheen korjausehdotuksiin. |
| 58–59, 92 | Ruotsin ja suomen kestoilmauksia puuttui. Hintavälin laskutusjakso jäi tarkistamatta. | `answer-fact-consistency.mjs` tunnistaa lisää kestoilmauksia ja tarkistaa hintavälin molempien päiden laskutusjakson. |
| 91–92 | Raportissa ei näkynyt uudelleentestistä pois jääneiden kysymysten määrää. Toistuva kysymys saattoi kasvattaa vertailulukua. | `bot-retest-comparison.mjs` laskee puuttuvat tapaukset kenttään `missingCases` ja vertaa kysymyksen, aiheen ja kielen yhdistelmää kerran. |
| 71 | Epäonnistunut lähetys tyhjensi viestikentän. | `public/widget.js` palauttaa luonnoksen ja sanelemisen kielen. Asiakas voi lähettää sen uudelleen tietoisesti. Asiakasviesti kirjataan välilehden keskusteluhistoriaan vasta palvelimen onnistuneen HTTP-vastauksen jälkeen. |
| 86 | Palautusohjeen uudessa PostgreSQL-tietokannassa oli oletusarvoinen `public`-skeema, jonka arkisto yritti luoda uudelleen. | `docs/DATABASE_BACKUP_RUNBOOK.md` päivitettiin eristetyn PostgreSQL 17 -palautuskokeen perusteella. Palautetut synteettiset rivit ja vierasavainten määrä vastasivat lähdettä. |

Lähdeviitteen ja luvun vastaavuus ovat savutestin havaintoja. Kattavuuden, semanttisen oikeellisuuden ja tuotannon viiveen mittaaminen edellyttää erikseen määriteltyä vertailuaineistoa. Jos verkkoyhteys katkeaa palvelimen käsiteltyä pyynnön, tämän työerän widget voi tarjota saman tekstin uudelleenlähetettäväksi. Pyyntöjen palvelinpuolen idempotenssi jää avoimeksi.

Palautus onnistuu peruuttamalla tämän työerän commit. Tietokannan skeema ja tuotantokonfiguraatio eivät kuulu työerään.
