# Respondo Sales CRM – käyttöönotto

## Toimintamalli
- Omistaja kirjautuu nykyisellä Respondo-omistajatunnuksella ja avaa /sales.
- Myyjät luodaan Myyjät-välilehdellä; kutsulinkki on kertakäyttöinen ja voimassa 72 tuntia.
- Myyjät hakevat yrityksiä ennen soittoa. Vain rekisteristä puuttuvan yrityksen voi varata.
- Uusi varaus on pysyvä. Rekisterissä olevaa yritystä ei saa varata eikä kontaktoida uudelleen missään tilassa. Alkuperäinen myyjä voi kirjata ensimmäisen puhelun tuloksen myös myöhemmin. Ylläpitäjän nykyisiä poisto-oikeuksia ei muuteta.
- Myyjä lähettää yrityskohtaisen tilauslinkin, jonka asiakas avaa samassa selaimessa kuin tilauksen. Asiakkaan Y-tunnuksen täytyy täsmätä.
- Kuukausitilauksen kertaprovisio 50 EUR, vuositilauksen 100 EUR. Ei provisiota ilmaisesta kokeilusta, nollalaskusta, testimaksusta tai epäonnistuneesta maksusta. Vahvistus vaatii todellisen Stripe-maksun. Laskun palautus tai riitautus peruu vahvistamattoman tilityksen tai ohjaa maksetun provision tarkistukseen.
- Ylläpitäjän maksetuksi-merkintä ei siirrä rahaa; maksut suoritetaan erikseen myyjän laskua vastaan.
- Yksi juridinen yritys = yksi provisio. Toimipisteitä ei käsitellä erillisinä, jos Y-tunnus on sama.

## Aktivointi ja julkaisu
1. Tämä haara pohjautuu Railwayn aktiiviseen tuotantoversioon 799872e372fce0923774c49a674ec36e71036961. CRM käyttää omaa respondo_crm-skeemaa ja /api/sales-crm-reittejä, eikä korvaa vanhaa myyntikumppanijärjestelmää. Nykyinen 250 EUR/kk, 2400 EUR/vuosi ja kokeilujakso sekä käyttöönoton laskutus säilyvät. Vain todellinen positiivinen toistuvan tilauksen maksu oikeuttaa provisioon, ei pelkkä käyttöönotto. Vanhan kumppanikoodin ja CRM-linkin kaksoisprovisio on estetty.
2. Aja npm run check ja npm test. Tee myös PostgreSQL- ja selainintegraatiotestit erillisessä ympäristössä.
3. Tarkista, että OWNER_EMAIL on oikea omistajan sähköposti ja että asiakas- ja myyjäistunnot eivät anna toistensa oikeuksia.
4. Aseta SALES_CRM_ENABLED=1 vasta hyväksytyssä ympäristössä. Muuttujan puuttuessa myynti-API:t ja provisiolaskenta ovat pois päältä.
5. Tarkista Stripe-webhookin tapahtumat: invoice.paid, customer.subscription.created/updated/deleted, charge.refunded, charge.dispute.created. Webhookin allekirjoitus on tarkistettava nykyisen palvelimen mekanismilla.
6. Varmista erillisellä Stripe-testiympäristöllä/refund-mockilla laskennan toiminta. Tuotantoprovisioiden kirjoittaminen testitapahtumista on tarkoituksella estetty.
7. Testaa kahden myyjän samanaikainen varaus, haku, kutsun kertakäyttöisyys, tilin sulkeminen, CSV-viennin omistajaoikeus, markkinointikielto, 0 euron kokeilulasku, peruutus, onnistunut kuukausi- ja vuositilaus sekä webhookin uudelleenlähetys ja palautus.
8. Varmista tietosuojainfo, säilytysajat, käyttöoikeudet ja myyntikumppanien sopimukset ennen oikeiden tietojen tallennusta.

## Rajaukset
Ei automaattista pankkisiirtoa, ei ulkoista maksullista CRM-palvelua, ei julkista myyjärekisteröitymistä. Uusintapuheluja ei tehdä. Yhteinen taulukko päivittyy 15 sekunnin välein. Myyntimateriaalit ja mahdollinen laajempi myyjäkohtainen raportointi voidaan lisätä erillisenä muutoksena.
