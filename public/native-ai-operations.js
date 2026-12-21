(() => {
  'use strict';
  const API='/api/app/native';
  const WEBSITE_REVIEWS='/api/app/import-website/refresh-reviews';
  const copy={
    fi:{webhookSettings:'Oma API / webhook',webhookRotate:'Luo tai vaihda allekirjoitusavain',webhookDisable:'Poista webhook käytöstä',webhookConfirm:'Haluatko ottaa allekirjoitetun webhookin käyttöön tai vaihtaa avaimen? Vanha avain lakkaa toimimasta heti.',webhookDisableConfirm:'Poistetaanko webhookin käyttö käytöstä?',webhookOnce:'Kopioi salainen allekirjoitusavain tästä. Sitä ei näytetä myöhemmin.',webhookEndpoint:'Webhook-osoite',webhookNoCost:'Webhookin vastaanotto toimii Respondon palvelimella ilman maksullista välityspalvelua. Lähettävä järjestelmä on määritettävä erikseen.',orders:'Tilaukset',ordersIntro:'Oman yrityksen tilaustiedot ilman maksullisia rajapintoja. Nämä ovat yrityksen tallentamia tilannekuvia, eivät reaaliaikaisia verkkokauppatietoja.',ordersRef:'Tilausnumero',ordersEmail:'Asiakkaan tilaus-sähköposti',ordersSource:'Tietolähde',ordersStatus:'Tilauksen tila',ordersTotal:'Summa sentteinä (valinnainen)',ordersSave:'Tallenna tilaustieto',ordersConfirm:'Vahvistan, että nämä tilaustiedot on tarkistettu yrityksessä. Respondo ei veloita tai lähetä tilausta.',ordersNone:'Ei tallennettuja tilauksia.',ordersUnverified:'Ei reaaliaikaista verkkokauppavarmistusta.',flows:'Automaatiot',flowsIntro:'Omat, maksuttomat työnkulut luovat vain sisäisiä tehtäviä, tikettejä ja hyväksyntäpyyntöjä. Ulkoisia viestejä tai maksuja ei lähetetä.',flowsCreate:'Luo työnkulku',flowsNew:'Työnkulun nimi',flowsTrigger:'Tapahtuma',flowsAction:'Toiminto',flowsDue:'Tehtävän määräaika (tuntia)',flowsApprovalPurpose:'Hyväksyntäpyynnön aihe',flowsEnable:'Ota käyttöön',flowsDisable:'Poista käytöstä',flowsConfirmEnable:'Otetaanko työnkulku käyttöön? Se voi luoda sisäisiä tehtäviä, mutta ei lähetä viestejä tai tee veloituksia.',flowsApprovals:'Hyväksyntää odottavat',flowsAcknowledge:'Merkitse käsitellyksi',flowsDismiss:'Hylkää',flowsEmpty:'Ei työnkulkuja.',flowsLocalOnly:'Ulkoinen toiminto tulee suorittaa erikseen hyväksynnän jälkeen.',flowsTask:'Luo tehtävä',flowsTicket:'Avaa tiketti',flowsApproval:'Pyydä hyväksyntä',flowsLead:'Uusi liidi',flowsRequest:'Asiakaspyyntö',freeQualityRun:'Aja maksuton vastausturvatesti',freeQualityResult:'Tarkistettavia vastauksia',tasks:'Työtehtävät',tasksIntro:'Respondon omat muistutukset ja jatkotoimet. Liidit ja asiakaspyynnöt voivat luoda tehtävän automaattisesti ilman ulkoisia palveluja.',tasksOpen:'Avoimet',tasksOverdue:'Myöhässä',tasksCompleted:'Valmiit',tasksDue:'Määräaika',tasksTitle:'Tehtävän otsikko',tasksDetails:'Tarkemmat tiedot',tasksCreate:'Luo oma tehtävä',tasksDone:'Merkitse tehdyksi',tasksReopen:'Avaa uudelleen',tasksEmpty:'Ei työtehtäviä.',tasksNoNotifications:'Muistutukset näkyvät vain Respondossa. Ulkoisia sähköposti- tai tekstiviesti-ilmoituksia ei lähetetä.',tasksUrgent:'Kiireellinen',tasksNormal:'Normaali',tasksLate:'Myöhässä',calendar:'Oma kalenteri',calendarIntro:'Respondon oma ajanvaraus ilman Googlea tai muuta ulkoista kalenteria. Vahvista työvaraus vasta tarkistettuasi työn keston ja asiakkaan tiedot.',calendarStart:'Alkamisaika',calendarEnd:'Päättymisaika',calendarAddSlot:'Lisää vapaa aika',calendarAvailable:'Vapaat ajat',calendarPending:'Vahvistusta odottavat varauspyynnöt',calendarConfirmed:'Varaukset',calendarConfirm:'Vahvista varaus',calendarReject:'Hylkää pyyntö',calendarCancel:'Peru varaus',calendarNote:'Päätöksen lisätiedot',calendarDuration:'Arvioitu työn kesto',calendarMinutes:'minuuttia',calendarNoSlots:'Ei vapaita aikoja.',calendarNoRequests:'Ei avoimia varauspyyntöjä.',calendarNoEvents:'Ei vielä varauksia.',calendarExternalWarning:'Varaukset tallennetaan vain Respondoon. Ulkoisia kalentereita ei päivitetä eikä asiakkaalle lähetetä automaattisesti vahvistusviestiä.',calendarConfirmPrompt:'Oletko tarkistanut työn keston, henkilökunnan saatavuuden sekä asiakkaan tiedot ja haluatko varata ajan?',calendarRejectPrompt:'Hylätäänkö tämä alustava varauspyyntö?',calendarCancelPrompt:'Perutaanko tämä sisäinen varaus? Asiakkaalle ei lähde automaattista ilmoitusta.',calendarInvalidDates:'Tarkista ajan alku ja loppu.',calendarNotifyManually:'Ilmoita vahvistus tai peruutus asiakkaalle erikseen.',calendarStatusBooked:'Varattu',calendarStatusOpen:'Vapaa',calendarStatusCancelled:'Peruttu',inbox:'Viestikeskus',inboxIntro:'Respondon omat verkkosivukeskustelut ja rajapintakanavien keskusteluhistoria. Verkkosivuchattiin voidaan vastata suoraan; muihin kanaviin tallennetaan vain luonnos.',inboxEmpty:'Ei keskusteluja.',inboxOpen:'Avaa keskustelu',inboxBack:'Palaa keskusteluihin',inboxReply:'Vastaa verkkosivuchattiin',inboxMailReply:'Lähetä hyväksytty sähköpostivastaus',inboxMetaReply:'Lähetä hyväksytty kanavavastaus',inboxMetaConfirm:'Vahvistatko tämän viestin lähettämisen asiakkaalle ulkoiseen viestikanavaan? Tarkista sisältö ja vastaanottaja.',inboxMetaSent:'Kanavavastaus lähetetty.',inboxMetaUnknown:'Lähetyksen tila on epävarma. Tarkista ulkoisesta kanavasta ennen uutta lähetystä.',inboxMailConfirm:'Hyväksytkö tämän viestin lähettämisen asiakkaan sähköpostiin? Tarkista sisältö, vastaanottaja ja mahdolliset varauslupaukset.',inboxMailSent:'Sähköposti lähetetty.',inboxMailUnknown:'Lähetyksen tila on epävarma. Tarkista lähettäjän sähköpostista ennen uutta yritystä.',inboxSaveDraft:'Tallenna luonnos',inboxNewNote:'Yksityinen muistiinpano',inboxNoteSave:'Lisää muistiinpano',inboxSuggestion:'Etsi lähdepohjainen ehdotus',inboxUseSuggestion:'Käytä ehdotusta luonnoksena',inboxNoSuggestion:'Ei riittävän varmaa lähde-ehdotusta.',inboxSuggestionWarning:'Tarkista lähteen ajantasaisuus, kieli ja soveltuvuus ennen lähettämistä.',inboxDraft:'Vastausluonnos',inboxExternalOnly:'Ulkoiselle kanavalle ei ole kytketty lähettämistä. Tämä viesti jää vain Respondon luonnokseksi.',inboxMarkClosed:'Merkitse käsitellyksi',inboxReopen:'Avaa uudelleen',inboxNoMessages:'Ei viestejä.',inboxNotes:'Sisäiset muistiinpanot',inboxSent:'Vastaus tallennettu verkkosivuchattiin.',inboxNoDelivery:'Ei lähetetty ulkoisiin palveluihin.',inboxMessage:'Kirjoita vastaus',inboxStatusOpen:'Avoin',inboxStatusClosed:'Suljettu',repairTitle:'Korjausehdotukset',repairIntro:'Ehdotukset perustuvat vain tämän yrityksen nykyisiin hyväksyttyihin tietoihin. Tarkista lähde ja vahvista yleispätevä kysymys ennen hyväksyntää.',repairApprove:'Hyväksy lähteeseen sidottu korjaus',repairQuestion:'Yleinen asiakaskysymys (ei henkilötietoja)',repairSource:'Ehdotettu lähde',repairNoCandidates:'Ei todennettavia korjausehdotuksia.',repairNote:'Vastaus haetaan aina alkuperäisestä hyväksytystä lähteestä. Lähteen poistuessa korjausta ei enää käytetä.',repairApproved:'Hyväksytyt korjaukset',repairConfirm:'Tarkistin lähteen oikeellisuuden. Hyväksyn tämän kysymyksen yhdistämisen lähteeseen.',repairQuality:'Ehdotus, ei varmennettu vastaus',zendesk:'Zendesk OAuth',zendeskIntro:'Yhdistä yrityksesi Zendesk-tili OAuth-valtuutuksella. Tukipyynnöt siirtyvät vain omalla hyväksynnälläsi.',zendeskNotConfigured:'Zendesk OAuth -sovellustunnuksia ei ole vielä asetettu. Ota yhteyttä Respondo-ylläpitoon.',zendeskDomain:'Zendesk-aliverkkotunnus',zendeskAuthorize:'Valtuuta Zendesk',zendeskScope:'Pyydettävät käyttöoikeudet: tickets:read ja tickets:write.',zendeskConnected:'Zendesk yhdistetty',zendeskDisconnected:'Zendesk ei yhdistetty',zendeskStartError:'Valtuutuslinkin luonti epäonnistui.',zendeskDisconnect:'Katkaise Zendesk-yhteys',zendeskDisconnectConfirm:'Poistetaanko Zendesk-valtuutus? Aiemmat vientitiedot säilyvät.',zendeskExportConsent:'Hyväksyn tämän asiakasasian lähettämisen Zendesk-palveluun.',zendeskSend:'Vie Zendesk-tukipyynnöksi',zendeskUnknown:'Vienti on epävarma. Tarkista Zendeskistä ennen uutta yritystä.',zendeskSent:'Zendesk-tunnus',zendeskHelp:'Valtuutuksen jälkeen voit viedä yksittäisiä tukipyyntöjä. Asiakkaiden tietoja ei lähetetä automaattisesti.',zendeskCallbackFailed:'Zendesk-valtuutus ei onnistunut. Tarkista yhteys ja käyttöoikeudet.',helpdesk:'Tukijärjestelmä',helpdeskIntro:'Yhdistä Freshdesk turvallisesti. Vain erikseen hyväksytyt tukipyynnöt lähetetään ulkoiseen palveluun.',subdomain:'Freshdesk-osoitteen alkuosa',apiKey:'Freshdesk API-avain',connect:'Yhdistä',test:'Testaa yhteys',disconnect:'Katkaise yhteys',connected:'Yhdistetty',notConnected:'Ei yhdistetty',requesterEmail:'Asiakkaan sähköposti',sendTicket:'Vie tukipyyntö Freshdeskiin',exportApproval:'Hyväksyn tämän asiakasasian lähettämisen ulkoiseen Freshdesk-palveluun.',exported:'Viety Freshdeskiin',exportUnknown:'Vienti voi olla kesken tai epävarma. Tarkista Freshdeskistä ennen uusintaa.',badCredential:'Yhteyttä ei voitu vahvistaa. Tarkista osoite ja API-avain.',confirmDisconnect:'Katkaistaanko Freshdesk-yhteys? Aiempien vientien loki säilyy.',quality:'Laatu',insights:'Tulokset',qualityIntro:'Käsittele puutteelliset vastaukset. Korjaukset eivät muuta botin tietopohjaa ilman erillistä hyväksyntää.',insightsIntro:'Vastaukset, liidit ja toiminnot kanavittain. Automaattinen vastaus ei todista asian ratkaisua.',period:'Ajanjakso',replies:'Viestit',automated:'AI-vastaukset',handoffs:'Siirrot ihmiselle',cited:'Lähteelliset AI-vastaukset',qualityOpen:'Avoimet laatutarkistukset',reviewReason:'Virheen tyyppi',flag:'Merkitse tarkistettavaksi',resolve:'Merkitse korjatuksi',dismiss:'Hylkää havainto',resolution:'Miten virhe korjattiin ja varmistettiin?',flags:'Tarkistettavat keskustelut',recentReviews:'Laatumerkinnät',channels:'Kanavittain',daily:'Päivittäiset keskustelut',disclaimerQuality:'Vastausprosentti ei ole asiakastyytyväisyys- tai oikeellisuusmittari. Virheellinen tieto pitää korjata hyväksyttyyn lähteeseen.',reasonIncorrect:'Virheellinen tieto',reasonOutdated:'Vanhentunut tieto',reasonLanguage:'Väärä kieli',reasonIntent:'Väärin ymmärretty kysymys',reasonHandoff:'Tarpeeton siirto',reasonOther:'Muu',knowledge:'Tietopohja',approvedFacts:'Hyväksytyt tiedot',contacts:'Asiakasrekisteri',tickets:'Tukipyynnöt',quotes:'Tarjoukset',rules:'Automaatiot',docs:'Tietopankki',
      contactIntro:'Tallennetut asiakkaat ja liidit.',crmImportPreview:'Esikatsele CRM-yhteystiedot',crmImportApprove:'Tuo valitut yhteystiedot',crmImportConsent:'Hyväksyn valittujen yhteystietojen kopioinnin Respondon asiakasrekisteriin. Olemassa olevia tietoja ei ylikirjoiteta.',crmImportResult:'CRM-yhteystiedot tuotu',ticketIntro:'Sisäiset palvelupyynnöt työntekijöille.',
      quoteIntro:'Luonnokset yrityksen tallennetuista hinnoista. Lähetys vaatii ihmisen hyväksynnän.',
      docsIntro:'Julkaise vain tarkistettua yritystietoa, jota botti saa käyttää vastauksissa.',cloudGoogle:'Yhdistä Google Drive',cloudMicrosoft:'Yhdistä SharePoint',cloudSite:'SharePoint-sivustotunnus',cloudListGoogle:'Näytä Drive-tiedostot',cloudListSharePoint:'Näytä SharePoint-tiedostot',cloudPublish:'Tuo ja julkaise',cloudApprove:'Vahvistan, että tämä valittu tiedosto sisältää vain tietoa, jota yritykseni saa julkaista asiakaspalvelubotissa.',cloudImported:'Tiedosto julkaistu tietopohjaan',cloudNextPage:'Seuraavat tiedostot',
      name:'Nimi',email:'Sähköposti',phone:'Puhelin',note:'Lisätiedot',save:'Tallenna',
      title:'Otsikko',details:'Kuvaus',priority:'Kiireellisyys',normal:'Normaali',urgent:'Kiireellinen',
      quantity:'Määrä',distance:'Ajomatka (km)',create:'Luo',approve:'Hyväksy',remove:'Poista',
      published:'Julkaistu',publishConsent:'Hyväksyn tiedon julkaisemisen botin tietopohjaan.',
      documentBody:'Dokumentin tarkistettu sisältö',empty:'Ei vielä tietoja.',
      loading:'Haetaan tietoja…',saving:'Tallennetaan…',saved:'Tallennettu.',
      error:'Toiminto epäonnistui.',notConfigured:'Aseta ensin palveluhinnat kohdassa Hintalaskuri.',
      new:'Uusi',contacted:'Kontaktoitu',qualified:'Kvalifioitu',won:'Voitettu',lost:'Hävitty',
      open:'Avoin',in_progress:'Käsittelyssä',waiting:'Odottaa',done:'Valmis',
      draft:'Luonnos',approved:'Hyväksytty',triggerLead:'Uusi liidi → tallenna CRM:ään',
      triggerAction:'Uusi asiakaspyyntö → luo tiketti',recent:'Viimeaikaiset automaatiot',
      confirmDelete:'Poistetaanko dokumentti myös botin tietopohjasta?',notice:'Sisäiset toiminnot suoritetaan Respondossa. Freshdesk-yhteys aktivoidaan vain erikseen.'},
    sv:{webhookSettings:'Eget API / webhook',webhookRotate:'Skapa eller byt signeringsnyckel',webhookDisable:'Inaktivera webhook',webhookConfirm:'Aktivera eller byt nyckel? Den gamla nyckeln slutar fungera direkt.',webhookDisableConfirm:'Vill du inaktivera webhook?',webhookOnce:'Kopiera signeringsnyckeln nu. Den visas inte igen.',webhookEndpoint:'Webhook-adress',webhookNoCost:'Mottagning använder Respondos egen server utan betald förmedlare. Avsändaren måste konfigureras separat.',orders:'Beställningar',ordersIntro:'Företagets egna orderstatus utan avgiftsbelagda API:er. Uppgifterna är företagets sparade ögonblicksbilder, inte direktdata.',ordersRef:'Ordernummer',ordersEmail:'Kundens e-post för beställningen',ordersSource:'Källa',ordersStatus:'Orderstatus',ordersTotal:'Belopp i cent (valfritt)',ordersSave:'Spara orderstatus',ordersConfirm:'Jag intygar att uppgifterna har kontrollerats. Respondo debiterar inte och skickar ingen beställning.',ordersNone:'Inga sparade beställningar.',ordersUnverified:'Inte verifierad direkt mot webbutiken.',flows:'Automatiseringar',flowsIntro:'Kostnadsfria interna arbetsflöden skapar bara uppgifter, ärenden och godkännanden. De skickar inga externa meddelanden och tar inte betalt.',flowsCreate:'Skapa arbetsflöde',flowsNew:'Arbetsflödets namn',flowsTrigger:'Händelse',flowsAction:'Åtgärd',flowsDue:'Uppgift inom (timmar)',flowsApprovalPurpose:'Godkännandet gäller',flowsEnable:'Aktivera',flowsDisable:'Inaktivera',flowsConfirmEnable:'Aktivera arbetsflödet? Endast interna uppgifter kan skapas.',flowsApprovals:'Väntar på granskning',flowsAcknowledge:'Markera granskad',flowsDismiss:'Avvisa',flowsEmpty:'Inga arbetsflöden.',flowsLocalOnly:'Utför externa åtgärder separat efter godkännande.',flowsTask:'Skapa uppgift',flowsTicket:'Öppna ärende',flowsApproval:'Begär godkännande',flowsLead:'Nytt lead',flowsRequest:'Kundförfrågan',freeQualityRun:'Kör kostnadsfri svarskontroll',freeQualityResult:'Svar att granska',tasks:'Uppgifter',tasksIntro:'Respondos egna påminnelser och uppföljningar. Leads och kundförfrågningar kan automatiskt skapa interna uppgifter utan externa tjänster.',tasksOpen:'Öppna',tasksOverdue:'Försenade',tasksCompleted:'Klart',tasksDue:'Förfallodag',tasksTitle:'Uppgiftens titel',tasksDetails:'Beskrivning',tasksCreate:'Skapa uppgift',tasksDone:'Markera klar',tasksReopen:'Öppna igen',tasksEmpty:'Inga uppgifter.',tasksNoNotifications:'Påminnelser visas endast i Respondo. Inga externa e-postmeddelanden eller SMS skickas.',tasksUrgent:'Brådskande',tasksNormal:'Normal',tasksLate:'Försenad',calendar:'Egen kalender',calendarIntro:'Respondos egen bokning utan Google eller externa kalendrar. Bekräfta endast efter att ha kontrollerat arbetslängd och kunduppgifter.',calendarStart:'Starttid',calendarEnd:'Sluttid',calendarAddSlot:'Lägg till ledig tid',calendarAvailable:'Lediga tider',calendarPending:'Bokningsförfrågningar som väntar på granskning',calendarConfirmed:'Bokningar',calendarConfirm:'Bekräfta bokning',calendarReject:'Avvisa förfrågan',calendarCancel:'Avboka',calendarNote:'Anteckning om beslut',calendarDuration:'Beräknad arbetstid',calendarMinutes:'minuter',calendarNoSlots:'Inga lediga tider.',calendarNoRequests:'Inga öppna förfrågningar.',calendarNoEvents:'Inga bokningar ännu.',calendarExternalWarning:'Bokningarna lagras endast i Respondo. Externa kalendrar uppdateras inte och kunden får ingen automatisk bekräftelse.',calendarConfirmPrompt:'Har du kontrollerat arbetslängd, personalens tillgänglighet och kunduppgifter och vill bekräfta bokningen?',calendarRejectPrompt:'Avvisa denna preliminära bokningsförfrågan?',calendarCancelPrompt:'Avboka den interna bokningen? Kunden meddelas inte automatiskt.',calendarInvalidDates:'Kontrollera start- och sluttid.',calendarNotifyManually:'Meddela kunden separat om bekräftelse eller avbokning.',calendarStatusBooked:'Bokad',calendarStatusOpen:'Ledig',calendarStatusCancelled:'Avbokad',inbox:'Inkorg',inboxIntro:'Respondos egna webbchattar och konversationshistorik från API-kanaler. Svar kan skickas till webbchatten; övriga kanaler sparas endast som utkast.',inboxEmpty:'Inga konversationer.',inboxOpen:'Öppna konversation',inboxBack:'Tillbaka till listan',inboxReply:'Svara i webbchatten',inboxMailReply:'Skicka godkänt e-postsvar',inboxMetaReply:'Skicka godkänt kanalsvar',inboxMetaConfirm:'Godkänner du att detta meddelande skickas till kunden i den externa kanalen? Kontrollera innehåll och mottagare.',inboxMetaSent:'Kanalsvar skickat.',inboxMetaUnknown:'Leveransstatus är osäker. Kontrollera den externa kanalen före ett nytt försök.',inboxMailConfirm:'Godkänner du att detta svar skickas till kundens e-post? Kontrollera innehåll, mottagare och eventuella bokningslöften.',inboxMailSent:'E-post skickat.',inboxMailUnknown:'Leveransstatus är osäker. Kontrollera Skickat innan du försöker igen.',inboxSaveDraft:'Spara utkast',inboxNewNote:'Privat anteckning',inboxNoteSave:'Lägg till anteckning',inboxSuggestion:'Hitta källbaserat förslag',inboxUseSuggestion:'Använd förslaget som utkast',inboxNoSuggestion:'Inget tillräckligt relevant källförslag.',inboxSuggestionWarning:'Kontrollera fakta, språk och relevans innan du skickar.',inboxDraft:'Svarsutkast',inboxExternalOnly:'Ingen leverans är ansluten för externa kanaler. Meddelandet sparas endast som utkast i Respondo.',inboxMarkClosed:'Markera som behandlad',inboxReopen:'Öppna igen',inboxNoMessages:'Inga meddelanden.',inboxNotes:'Interna anteckningar',inboxSent:'Svar sparat i webbchatten.',inboxNoDelivery:'Inte skickat till externa tjänster.',inboxMessage:'Skriv svar',inboxStatusOpen:'Öppen',inboxStatusClosed:'Stängd',repairTitle:'Förslag till rättelser',repairIntro:'Förslagen kommer enbart från företagets aktuella godkända källor. Kontrollera källan och en allmän fråga före godkännande.',repairApprove:'Godkänn källbunden rättelse',repairQuestion:'Allmän kundfråga (utan personuppgifter)',repairSource:'Föreslagen källa',repairNoCandidates:'Inga verifierbara rättelseförslag.',repairNote:'Svaret hämtas alltid från den ursprungliga godkända källan. Rättelsen upphör om källan tas bort.',repairApproved:'Godkända rättelser',repairConfirm:'Jag har kontrollerat källan och godkänner kopplingen.',repairQuality:'Förslag, inte ett verifierat svar',zendesk:'Zendesk OAuth',zendeskIntro:'Anslut företagets Zendesk-konto med OAuth. Supportärenden exporteras endast med ditt uttryckliga godkännande.',zendeskNotConfigured:'Zendesk OAuth-klienten är inte konfigurerad. Kontakta Respondo-administratören.',zendeskDomain:'Zendesk-underdomän',zendeskAuthorize:'Auktorisera Zendesk',zendeskScope:'Begärda behörigheter: tickets:read och tickets:write.',zendeskConnected:'Zendesk ansluten',zendeskDisconnected:'Zendesk inte ansluten',zendeskStartError:'Kunde inte starta auktoriseringen.',zendeskDisconnect:'Koppla bort Zendesk',zendeskDisconnectConfirm:'Ta bort Zendesk-auktoriseringen? Exporthistoriken behålls.',zendeskExportConsent:'Jag godkänner att detta kundärende skickas till Zendesk.',zendeskSend:'Exportera till Zendesk',zendeskUnknown:'Exportstatus oklar. Kontrollera Zendesk före ett nytt försök.',zendeskSent:'Zendesk-ärende',zendeskHelp:'Efter auktorisering kan du exportera enskilda ärenden. Kunddata skickas inte automatiskt.',zendeskCallbackFailed:'Zendesk-auktoriseringen misslyckades. Kontrollera behörigheterna.',helpdesk:'Supportsystem',helpdeskIntro:'Anslut Freshdesk säkert. Endast separat godkända ärenden skickas till tjänsten.',subdomain:'Freshdesk-underdomän',apiKey:'Freshdesk API-nyckel',connect:'Anslut',test:'Testa anslutning',disconnect:'Koppla bort',connected:'Ansluten',notConnected:'Inte ansluten',requesterEmail:'Kundens e-post',sendTicket:'Exportera ärende till Freshdesk',exportApproval:'Jag godkänner att kundärendet skickas till Freshdesk.',exported:'Exporterad till Freshdesk',exportUnknown:'Exportstatus är osäker. Kontrollera i Freshdesk före nytt försök.',badCredential:'Anslutningen kunde inte verifieras. Kontrollera domän och API-nyckel.',confirmDisconnect:'Koppla bort Freshdesk? Tidigare exporthistorik sparas.',quality:'Kvalitet',insights:'Resultat',qualityIntro:'Granska osäkra svar. Ändringar i kunskapsbasen kräver separat godkännande.',insightsIntro:'Svar, leads och åtgärder per kanal. Ett automatiskt svar är inte ett bevis på att ärendet lösts.',period:'Period',replies:'Meddelanden',automated:'AI-svar',handoffs:'Överlämningar',cited:'AI-svar med källor',qualityOpen:'Öppna kvalitetsgranskningar',reviewReason:'Feltyp',flag:'Markera för granskning',resolve:'Markera som åtgärdad',dismiss:'Avfärda',resolution:'Hur rättades och verifierades felet?',flags:'Konversationer att granska',recentReviews:'Kvalitetsrapporter',channels:'Per kanal',daily:'Dagliga konversationer',disclaimerQuality:'Svarsfrekvensen mäter varken kundnöjdhet eller korrekthet. Felaktig information ska korrigeras i en godkänd källa.',reasonIncorrect:'Felaktig information',reasonOutdated:'Inaktuell information',reasonLanguage:'Fel språk',reasonIntent:'Missförstod frågan',reasonHandoff:'Onödig överlämning',reasonOther:'Annat',knowledge:'Kunskapsbas',approvedFacts:'Godkända uppgifter',contacts:'Kundregister',tickets:'Supportärenden',quotes:'Offerter',rules:'Automatiseringar',docs:'Kunskapsbas',
      contactIntro:'Sparade kunder och leads.',crmImportPreview:'Förhandsgranska CRM-kontakter',crmImportApprove:'Importera valda kontakter',crmImportConsent:'Jag godkänner kopiering av valda kontakter till Respondo. Befintliga uppgifter skrivs inte över.',crmImportResult:'CRM-kontakter importerade',ticketIntro:'Interna serviceärenden för personal.',
      quoteIntro:'Utkast baserade på företagets sparade priser. Leverans kräver mänskligt godkännande.',
      docsIntro:'Publicera endast granskade företagsuppgifter som botten får använda.',cloudGoogle:'Anslut Google Drive',cloudMicrosoft:'Anslut SharePoint',cloudSite:'SharePoint-webbplats-ID',cloudListGoogle:'Visa Drive-filer',cloudListSharePoint:'Visa SharePoint-filer',cloudPublish:'Importera och publicera',cloudApprove:'Jag bekräftar att den valda filen endast innehåller information som mitt företag får publicera i kundservicebotten.',cloudImported:'Filen publicerad i kunskapsbasen',cloudNextPage:'Nästa filer',
      name:'Namn',email:'E-post',phone:'Telefon',note:'Anteckningar',save:'Spara',
      title:'Rubrik',details:'Beskrivning',priority:'Prioritet',normal:'Normal',urgent:'Brådskande',
      quantity:'Antal',distance:'Körsträcka (km)',create:'Skapa',approve:'Godkänn',remove:'Ta bort',
      published:'Publicerad',publishConsent:'Jag godkänner publicering i bottens kunskapsbas.',
      documentBody:'Granskat dokumentinnehåll',empty:'Inga poster ännu.',
      loading:'Hämtar uppgifter…',saving:'Sparar…',saved:'Sparat.',
      error:'Åtgärden misslyckades.',notConfigured:'Ange tjänstepriser i prisberäknaren först.',
      new:'Ny',contacted:'Kontaktad',qualified:'Kvalificerad',won:'Vunnen',lost:'Förlorad',
      open:'Öppen',in_progress:'Pågår',waiting:'Väntar',done:'Klar',
      draft:'Utkast',approved:'Godkänd',triggerLead:'Nytt lead → spara i CRM',
      triggerAction:'Ny kundförfrågan → skapa ärende',recent:'Senaste automatiseringar',
      confirmDelete:'Ta bort dokumentet även från bottens kunskapsbas?',notice:'Interna funktioner körs i Respondo. Freshdesk ansluts endast separat.'},
    en:{webhookSettings:'Own API / webhook',webhookRotate:'Create or rotate signing key',webhookDisable:'Disable webhook',webhookConfirm:'Enable or rotate this signing key? The old key stops working immediately.',webhookDisableConfirm:'Disable this webhook?',webhookOnce:'Copy this secret signing key now. It will not be shown again.',webhookEndpoint:'Webhook endpoint',webhookNoCost:'Webhook ingestion runs on Respondo without a paid relay. Configure the sending application separately.',orders:'Orders',ordersIntro:'Company-managed order statuses without paid APIs. These are seller-provided snapshots, not real-time store data.',ordersRef:'Order reference',ordersEmail:'Customer order email',ordersSource:'Source',ordersStatus:'Order status',ordersTotal:'Amount in cents (optional)',ordersSave:'Save order status',ordersConfirm:'I confirm that my business verified this order information. Respondo does not charge or dispatch anything.',ordersNone:'No stored orders yet.',ordersUnverified:'Not verified against live merchant data.',flows:'Automations',flowsIntro:'Free internal workflows only create tasks, tickets and owner approval requests. No outside messages, charges or bookings.',flowsCreate:'Create workflow',flowsNew:'Workflow name',flowsTrigger:'Trigger',flowsAction:'Action',flowsDue:'Task due in hours',flowsApprovalPurpose:'Approval purpose',flowsEnable:'Enable',flowsDisable:'Disable',flowsConfirmEnable:'Enable this workflow? It can create internal tasks, but cannot send messages or charge customers.',flowsApprovals:'Owner review queue',flowsAcknowledge:'Mark reviewed',flowsDismiss:'Dismiss',flowsEmpty:'No workflows yet.',flowsLocalOnly:'External action must be separately approved and executed.',flowsTask:'Create task',flowsTicket:'Open ticket',flowsApproval:'Request approval',flowsLead:'New lead',flowsRequest:'Customer request',freeQualityRun:'Run free answer safety checks',freeQualityResult:'Answers to review',tasks:'Tasks',tasksIntro:'Respondo-native reminders and follow-ups. Leads and customer actions can automatically create internal tasks without outside services.',tasksOpen:'Open',tasksOverdue:'Overdue',tasksCompleted:'Completed',tasksDue:'Due date',tasksTitle:'Task title',tasksDetails:'Details',tasksCreate:'Create task',tasksDone:'Mark done',tasksReopen:'Reopen',tasksEmpty:'No tasks yet.',tasksNoNotifications:'Reminders are displayed inside Respondo only. No external emails or SMS messages are sent.',tasksUrgent:'Urgent',tasksNormal:'Normal',tasksLate:'Overdue',calendar:'Own calendar',calendarIntro:'Respondo-native booking without Google or other external calendars. Confirm only after verifying workload duration and customer details.',calendarStart:'Start time',calendarEnd:'End time',calendarAddSlot:'Add available time',calendarAvailable:'Open slots',calendarPending:'Booking requests awaiting approval',calendarConfirmed:'Reservations',calendarConfirm:'Confirm booking',calendarReject:'Reject request',calendarCancel:'Cancel booking',calendarNote:'Decision note',calendarDuration:'Estimated job duration',calendarMinutes:'minutes',calendarNoSlots:'No available slots.',calendarNoRequests:'No pending requests.',calendarNoEvents:'No reservations yet.',calendarExternalWarning:'Reservations are stored only in Respondo. No external calendar is updated and no customer confirmation is sent automatically.',calendarConfirmPrompt:'Have you checked the work duration, staff availability, and customer details and want to confirm?',calendarRejectPrompt:'Reject this tentative booking request?',calendarCancelPrompt:'Cancel this internal booking? The customer will not be notified automatically.',calendarInvalidDates:'Check the start and end times.',calendarNotifyManually:'Notify the customer separately of confirmation or cancellation.',calendarStatusBooked:'Booked',calendarStatusOpen:'Open',calendarStatusCancelled:'Cancelled',inbox:'Inbox',inboxIntro:'Respondo website conversations and history from API channels. Replies can be delivered to the website chat; other channels save drafts only.',inboxEmpty:'No conversations yet.',inboxOpen:'Open conversation',inboxBack:'Back to conversations',inboxReply:'Reply to website chat',inboxMailReply:'Send approved email reply',inboxMetaReply:'Send approved channel reply',inboxMetaConfirm:'Approve sending this message to the customer through the external channel? Check recipient and content.',inboxMetaSent:'Channel reply sent.',inboxMetaUnknown:'Delivery uncertain. Check the external channel before trying another message.',inboxMailConfirm:'Approve sending this message to the customer email? Verify the content, recipient and any booking promises.',inboxMailSent:'Email sent.',inboxMailUnknown:'Delivery status is uncertain. Check the sending mailbox before attempting another reply.',inboxSaveDraft:'Save draft',inboxNewNote:'Private note',inboxNoteSave:'Add note',inboxSuggestion:'Find source-backed suggestion',inboxUseSuggestion:'Use suggestion as draft',inboxNoSuggestion:'No sufficiently relevant source suggestion.',inboxSuggestionWarning:'Review source accuracy, language and relevance before sending.',inboxDraft:'Reply draft',inboxExternalOnly:'External message delivery is not connected. This message remains a draft inside Respondo.',inboxMarkClosed:'Mark resolved',inboxReopen:'Reopen',inboxNoMessages:'No messages.',inboxNotes:'Internal notes',inboxSent:'Reply saved to website chat.',inboxNoDelivery:'No external provider was contacted.',inboxMessage:'Write reply',inboxStatusOpen:'Open',inboxStatusClosed:'Closed',repairTitle:'Suggested fixes',repairIntro:'Suggestions use only this company’s currently approved facts. Verify the source and a generic customer question before approving.',repairApprove:'Approve source-backed fix',repairQuestion:'Generic customer question (no personal data)',repairSource:'Suggested evidence',repairNoCandidates:'No source-backed fix suggestions available.',repairNote:'The answer is read from the original approved source each time. Removing the source disables the fix.',repairApproved:'Approved fixes',repairConfirm:'I verified the source and approve linking this question to it.',repairQuality:'Suggestion, not verified answer',zendesk:'Zendesk OAuth',zendeskIntro:'Connect your company Zendesk account using OAuth. Support tickets are exported only with your explicit approval.',zendeskNotConfigured:'The Zendesk OAuth client is not configured yet. Contact your Respondo administrator.',zendeskDomain:'Zendesk subdomain',zendeskAuthorize:'Authorize Zendesk',zendeskScope:'Requested scopes: tickets:read and tickets:write.',zendeskConnected:'Zendesk connected',zendeskDisconnected:'Zendesk disconnected',zendeskStartError:'Could not start Zendesk authorization.',zendeskDisconnect:'Disconnect Zendesk',zendeskDisconnectConfirm:'Remove Zendesk authorization? Previous export audit is retained.',zendeskExportConsent:'I approve sending this customer ticket to Zendesk.',zendeskSend:'Export to Zendesk',zendeskUnknown:'Export status is uncertain. Check Zendesk before retrying.',zendeskSent:'Zendesk ticket',zendeskHelp:'After authorization you can export tickets individually. No customer data is sent automatically.',zendeskCallbackFailed:'Zendesk authorization failed. Check your account permissions.',helpdesk:'Helpdesk',helpdeskIntro:'Connect Freshdesk securely. Only individually approved support tickets are sent to this external provider.',subdomain:'Freshdesk subdomain',apiKey:'Freshdesk API key',connect:'Connect',test:'Test connection',disconnect:'Disconnect',connected:'Connected',notConnected:'Not connected',requesterEmail:'Customer email',sendTicket:'Export ticket to Freshdesk',exportApproval:'I approve sending this customer ticket to the external Freshdesk service.',exported:'Exported to Freshdesk',exportUnknown:'Export status is uncertain. Reconcile in Freshdesk before any repeat.',badCredential:'The connection could not be verified. Check the domain and API key.',confirmDisconnect:'Disconnect Freshdesk? Previous export audit records remain.',quality:'Quality',insights:'Outcomes',qualityIntro:'Review uncertain answers. Changing the bot knowledge base requires separate approval.',insightsIntro:'Replies, leads and actions by channel. Automated replies do not prove customer resolution.',period:'Period',replies:'Messages',automated:'AI replies',handoffs:'Human handoffs',cited:'AI replies with sources',qualityOpen:'Open quality reviews',reviewReason:'Review reason',flag:'Flag for review',resolve:'Mark as fixed',dismiss:'Dismiss',resolution:'How was the issue corrected and verified?',flags:'Conversations to review',recentReviews:'Quality reviews',channels:'By channel',daily:'Daily conversations',disclaimerQuality:'Reply rate is not a customer-satisfaction or factual-accuracy metric. Correct false facts in an approved source.',reasonIncorrect:'Incorrect fact',reasonOutdated:'Outdated fact',reasonLanguage:'Wrong language',reasonIntent:'Misunderstood question',reasonHandoff:'Unnecessary handoff',reasonOther:'Other',knowledge:'Knowledge base',approvedFacts:'Approved facts',contacts:'Customer CRM',tickets:'Support tickets',quotes:'Quote drafts',rules:'Automations',docs:'Knowledge documents',
      contactIntro:'Saved customers and leads.',crmImportPreview:'Preview CRM contacts',crmImportApprove:'Import selected contacts',crmImportConsent:'I approve copying the selected contacts into Respondo. Existing records will not be overwritten.',crmImportResult:'CRM contacts imported',ticketIntro:'Internal service requests for your team.',
      quoteIntro:'Drafts based on your saved service prices. Sending requires human approval.',
      docsIntro:'Publish only verified business facts that the bot may use in its answers.',cloudGoogle:'Connect Google Drive',cloudMicrosoft:'Connect SharePoint',cloudSite:'SharePoint site ID',cloudListGoogle:'List Drive files',cloudListSharePoint:'List SharePoint files',cloudPublish:'Import and publish',cloudApprove:'I confirm that this selected file contains only information my company is authorized to publish through the customer-service bot.',cloudImported:'File published to knowledge base',cloudNextPage:'Next files',
      name:'Name',email:'Email',phone:'Phone',note:'Notes',save:'Save',
      title:'Title',details:'Details',priority:'Priority',normal:'Normal',urgent:'Urgent',
      quantity:'Quantity',distance:'Travel distance (km)',create:'Create',approve:'Approve',remove:'Remove',
      published:'Published',publishConsent:'I approve publishing this content to the bot knowledge base.',
      documentBody:'Verified document text',empty:'No entries yet.',
      loading:'Loading data…',saving:'Saving…',saved:'Saved.',
      error:'The operation failed.',notConfigured:'Configure service prices in the quote calculator first.',
      new:'New',contacted:'Contacted',qualified:'Qualified',won:'Won',lost:'Lost',
      open:'Open',in_progress:'In progress',waiting:'Waiting',done:'Done',
      draft:'Draft',approved:'Approved',triggerLead:'Lead captured → save contact',
      triggerAction:'Customer action → open ticket',recent:'Recent automations',
      confirmDelete:'Remove this document from the bot knowledge base as well?',notice:'Internal actions run in Respondo. Freshdesk is connected only through a separate approval.'}
  };
  function locale(){
    const value=String(document.querySelector('#respondoWorkspace')?.dataset.lang ||
      document.documentElement.lang||'en').slice(0,2).toLowerCase();
    return copy[value]||copy.en;
  }
  function el(tag,cls,content){
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(content!==undefined)node.textContent=String(content);
    return node;
  }
  function fields(form,items){
    for(const item of items){
      const label=el('label','native-label',item.label);
      const control=item.multiline?document.createElement('textarea'):document.createElement('input');
      control.name=item.name;
      if(item.type)control.type=item.type;
      control.required=item.required!==false;
      if(item.min!==undefined)control.min=String(item.min);
      if(item.step!==undefined)control.step=String(item.step);
      if(item.maxlength)control.maxLength=item.maxlength;
      if(item.multiline)control.rows=4;
      label.appendChild(control);
      form.appendChild(label);
    }
  }
  function button(text,type='submit'){
    const b=el('button','native-button',text);b.type=type;return b;
  }
  function select(options,value,onChange){
    const node=el('select','native-select');
    for(const [key,name] of options){
      const o=el('option','',name);o.value=key;node.appendChild(o);
    }
    node.value=value;
    node.setAttribute('aria-label','Status');
    node.addEventListener('change',()=>onChange(node.value));
    return node;
  }
  function localStatus(value,t){return t[value]||value;}
  function idGuard(value){return typeof value==='string'&&/^[0-9a-f-]{36}$/i.test(value);}
  function init(){
    const app=document.getElementById('app');
    if(!app)return;
    new MutationObserver(mount).observe(app,{childList:true,subtree:true});
    mount();
  }
  function mount(){
    const target=document.getElementById('respondoNativeOperationsMount');
    if(!target||target.dataset.bound==='yes')return;
    target.dataset.bound='yes';
    const language=String(document.querySelector('#respondoWorkspace')?.dataset.lang||
      document.documentElement.lang||'en').slice(0,2).toLowerCase();
    const t=locale();
    const tabs=el('div','native-tabs');
    tabs.setAttribute('role','tablist');
    const content=el('div','native-content');
    const feedback=el('p','native-feedback',t.loading);
    feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
    target.append(tabs,content,feedback,el('p','native-disclaimer',t.notice));
    let active=new URLSearchParams(location.search).has('zendesk')?'zendesk':'contacts',data=null,report=null,conversions=null,sales=null,scheduledQuality=null,capabilityStatus=null,feedbackSummary=null,websiteChanges=null,repair=null,helpdesk=null,zendesk=null,taskboard=null,flows=null,orders=null,schedule=null,scheduleNotices=null,inbox=null,threadDetail=null,selectedThread=null,suggestion=null,busy=false,days=30,pendingDeliveryId=null,pendingReplyText='';
    const kinds=['contacts','tickets','quotes','rules','docs','inbox','calendar','tasks','flows','orders','quality','insights','helpdesk','zendesk'];
    function selectTool(kind){
      if(active!==kind)content.replaceChildren();
      active=kind;
      if(kind==='tasks'&&!taskboard)loadTasks();
      else if(kind==='flows'&&!flows)loadFlows();
      else if(kind==='orders'&&!orders)loadOrders();
      else if(kind==='calendar'&&!schedule)loadSchedule();
      else if(kind==='inbox'&&!inbox)loadInbox();
      else if(kind==='quality'){
        if(!report)loadQuality();
        if(!repair)loadRepair();
        if(!websiteChanges)loadWebsiteChanges();
        else render();
      }else if(kind==='zendesk'&&!zendesk)loadZendesk();
      else if(kind==='helpdesk'&&!helpdesk)loadHelpdesk();
      else if(kind==='insights'&&(!report||conversions?.days!==days))loadQuality();
      else render();
    }
    for(const kind of kinds){
      const b=button(t[kind],'button');
      b.dataset.tab=kind;b.setAttribute('role','tab');
      if(kind==='zendesk'){b.hidden=true;b.style.display='none';}
      b.addEventListener('click',()=>selectTool(kind));
      tabs.appendChild(b);
    }
    function selectRequestedTool(){
      const kind=target.dataset.requestedTab;
      delete target.dataset.requestedTab;
      if(kinds.includes(kind)&&kind!=='zendesk')selectTool(kind);
    }
    target.addEventListener('respondo:select-native-tab',selectRequestedTool);
    async function request(method,path=API,payload){
      const response=await fetch(path,{
        method,credentials:'same-origin',cache:'no-store',
        headers:{accept:'application/json','content-type':'application/json'},
        ...(payload?{body:JSON.stringify(payload)}:{})
      });
      const result=await response.json().catch(()=>({}));
      if(!response.ok){
        const error=Error(String(result.error||t.error).slice(0,200));
        error.status=response.status;
        throw error;
      }
      return path===WEBSITE_REVIEWS?result:result.data;
    }




    const ORDERS=API+'/orders';
    async function loadOrders(){
      try{orders=await request('GET',ORDERS);feedback.textContent='';render();}
      catch(error){feedback.textContent=error.message||t.error;}
    }
    function renderOrders(){
      content.replaceChildren(el('p','native-intro',t.ordersIntro),
        el('p','native-disclaimer',t.ordersUnverified));
      if(!orders){content.appendChild(el('p','native-empty',t.loading));return;}
      const form=el('form','native-form');
      const field=(labelText,type='text',required=true)=>{
        const label=el('label','native-label',labelText);
        const input=el('input','native-input');input.type=type;input.required=required;
        label.appendChild(input);form.appendChild(label);return input;
      };
      const reference=field(t.ordersRef);reference.maxLength=80;
      const customerEmail=field(t.ordersEmail,'email');customerEmail.maxLength=254;
      const sourceLabel=el('label','native-label',t.ordersSource);
      const source=select(['manual','shopify','woocommerce'].map(x=>[x,x]),
        'manual',()=>{});sourceLabel.appendChild(source);form.appendChild(sourceLabel);
      const statusLabel=el('label','native-label',t.ordersStatus);
      const status=select(['pending','paid','processing','shipped','delivered','cancelled','refunded']
        .map(x=>[x,x]),'processing',()=>{});statusLabel.appendChild(status);
      form.appendChild(statusLabel);
      const amount=field(t.ordersTotal,'number',false);amount.min='0';
      amount.max='1000000000';amount.step='1';
      form.appendChild(button(t.ordersSave));
      form.addEventListener('submit',async(event)=>{
        event.preventDefault();
        if(busy||!window.confirm(t.ordersConfirm))return;
        busy=true;feedback.textContent=t.saving;
        try{
          await request('POST',ORDERS,{
            reference:reference.value,customerEmail:customerEmail.value,
            source:source.value,status:status.value,
            totalCents:amount.value?Number(amount.value):null,
            currency:'EUR',approved:true
          });
          await loadOrders();feedback.textContent=t.saved;
        }catch(error){feedback.textContent=error.message||t.error;}
        finally{busy=false;}
      });
      content.appendChild(form);
      const list=el('div','native-list');
      for(const order of orders.orders||[]){
        list.appendChild(recordCard(order.external_ref,
          order.status+' · '+order.source+' · '+t.ordersUnverified));
      }
      if(!(orders.orders||[]).length)list.appendChild(el('p','native-empty',t.ordersNone));
      content.appendChild(list);
    }
    const FLOWS=API+'/free-workflows';
    async function loadFlows(){
      try{flows=await request('GET',FLOWS);feedback.textContent='';render();}
      catch(error){feedback.textContent=error.message||t.error;}
    }
    async function flowAction(method,path,payload){
      if(busy)return;
      busy=true;feedback.textContent=t.saving;
      try{await request(method,path,payload);await loadFlows();feedback.textContent=t.saved;}
      catch(error){feedback.textContent=error.message||t.error;}
      finally{busy=false;}
    }
    function renderFlows(){
      content.replaceChildren(el('p','native-intro',t.flowsIntro),
        el('p','native-disclaimer',t.flowsLocalOnly));
      if(!flows){content.appendChild(el('p','native-empty',t.loading));return;}
      // Reuse the existing first-party execution engine. Templates create
      // multi-action workflows DISABLED until explicit owner activation.
      const examplePanel=el('section','native-guided-workflows');
      const languageLabel=(fi,sv,en)=>language==='fi'?fi:language==='sv'?sv:en;
      const showExamples=button(languageLabel(
        'Valmiit työnkulkupohjat','Färdiga arbetsflöden','Guided workflow templates'),'button');
      examplePanel.appendChild(showExamples);
      const templatesHost=el('div','native-guided-workflow-content');
      examplePanel.appendChild(templatesHost);
      showExamples.addEventListener('click',async()=>{
        showExamples.disabled=true;
        try{
          const result=await request('GET',FLOWS+'/templates');
          templatesHost.replaceChildren();
          for(const template of result.templates||[]){
            const lang=['fi','sv','en'].includes(language)?language:'en';
            const title=template.name?.[lang]||template.name?.en||template.id;
            const card=recordCard(title,(template.steps?.[lang]||[]).join(' → '));
            card.appendChild(el('p','native-disclaimer',languageLabel(
              'Vain Respondon sisäiset tehtävät ja hyväksyntäpyynnöt. Ei automaattisia viestejä, maksuja tai asiakaslomaketta.',
              'Endast interna uppgifter och godkännanden. Inga automatiska meddelanden eller betalningar.',
              'Internal tasks and approvals only. No automatic messages, payments or customer intake forms.')));
            const create=button(languageLabel(
              'Luo pois käytöstä','Skapa inaktiverat','Create disabled workflow'),'button');
            create.addEventListener('click',()=>{
              if(busy||!window.confirm(languageLabel(
                'Luodaanko tämä työnkulku pois käytöstä? Sen käynnistäminen vaatii erillisen hyväksynnän.',
                'Skapa detta arbetsflöde inaktiverat? Det måste aktiveras separat.',
                'Create this workflow disabled? Activation requires a separate approval.')))return;
              flowAction('POST',FLOWS+'/from-template',{templateId:template.id,approved:true});
            });
            card.appendChild(create);templatesHost.appendChild(card);
          }
        }catch(error){feedback.textContent=error.message||t.error;}
        finally{showExamples.disabled=false;}
      });
      content.appendChild(examplePanel);
      // Local description parser supports only existing internal workflow
      // actions. A suggestion never activates or executes automatically.
      const assisted=el('section','native-guided-workflows');
      assisted.appendChild(el('h4','native-subtitle',languageLabel(
        'Kuvaile työnkulku','Beskriv ett arbetsflöde','Describe a workflow')));
      assisted.appendChild(el('p','native-disclaimer',languageLabel(
        'Esimerkki: Kun tarjouspyyntö saapuu, luo tehtävä ja pyydä hyväksyntä. Vain sisäiset tehtävät, tiketit ja hyväksynnät.',
        'Exempel: När en offertförfrågan kommer, skapa en uppgift och begär godkännande.',
        'Example: When a quote request arrives, create a task and request approval. Only internal actions are supported.')));
      const description=el('textarea','native-input');description.rows=3;
      description.maxLength=600;description.setAttribute('aria-label',languageLabel(
        'Työnkulun kuvaus','Beskrivning av arbetsflödet','Workflow description'));
      assisted.appendChild(description);
      const preview=button(languageLabel(
        'Ehdota turvallista työnkulkua','Föreslå säkert arbetsflöde','Preview a safe workflow'),'button');
      const suggestions=el('div','native-guided-workflow-content');
      assisted.append(preview,suggestions);
      preview.addEventListener('click',async()=>{
        if(busy)return;
        busy=true;preview.disabled=true;
        try{
          const idea=await request('POST',FLOWS+'/describe',{description:description.value});
          suggestions.replaceChildren();
          const rule=idea.rule;
          const card=recordCard(rule.name,rule.trigger+' · '+
            rule.actions.map(a=>a.type+(a.purpose?' ('+a.purpose+')':'')).join(' + '));
          card.appendChild(el('p','native-disclaimer',languageLabel(
            'Tämä on sääntöihin perustuva ehdotus, ei vapaa AI-toiminto. Ulkoisia viestejä tai maksuja ei lähetetä.',
            'Detta är ett regelbaserat förslag, inte en fri AI-åtgärd. Inga externa meddelanden eller betalningar.',
            'This is a rule-based suggestion, not an unrestricted AI action. No external messages or payments.')));
          const create=button(languageLabel(
            'Tallenna pois käytöstä','Spara inaktiverat','Save disabled'),'button');
          create.addEventListener('click',()=>{
            if(!window.confirm(languageLabel(
              'Luodaanko juuri näytetty sääntö pois käytöstä? Aktivointi tehdään erikseen.',
              'Spara det visade arbetsflödet inaktiverat? Aktivering görs separat.',
              'Save this reviewed workflow disabled? Activation is separate.')))return;
            flowAction('POST',FLOWS,rule);
          });
          card.appendChild(create);suggestions.appendChild(card);
          feedback.textContent='';
        }catch(error){suggestions.replaceChildren();feedback.textContent=error.message||t.error;}
        finally{busy=false;preview.disabled=false;}
      });
      content.appendChild(assisted);
      const form=el('form','native-form');
      const nameLabel=el('label','native-label',t.flowsNew);
      const name=el('input','native-input');name.required=true;name.minLength=3;
      name.maxLength=160;name.placeholder=t.flowsNew;nameLabel.appendChild(name);
      const triggerLabel=el('label','native-label',t.flowsTrigger);
      const trigger=select([['lead_captured',t.flowsLead],['action_requested',t.flowsRequest]],
        'lead_captured',()=>{});triggerLabel.appendChild(trigger);
      const actionLabel=el('label','native-label',t.flowsAction);
      const action=select([['create_task',t.flowsTask],['open_ticket',t.flowsTicket],
        ['request_approval',t.flowsApproval]],'create_task',()=>{});
      actionLabel.appendChild(action);
      const purposeLabel=el('label','native-label',t.flowsApprovalPurpose);
      const purpose=select(['reply','booking','quote','payment','refund','discount','other']
        .map(x=>[x,x]),'quote',()=>{});purposeLabel.appendChild(purpose);
      const dueLabel=el('label','native-label',t.flowsDue);
      const due=el('input','native-input');due.type='number';due.min='1';
      due.max='168';due.value='24';dueLabel.appendChild(due);
      const conditionLabel=el('label','native-label',languageLabel('Pyynnön tyyppi','Typ av förfrågan','Request type'));
      const any=languageLabel('Kaikki','Alla','Any');
      const requestType=select([['',any],['quote',languageLabel('Tarjous','Offert','Quote')],['booking',languageLabel('Varaus','Bokning','Booking')],['callback',languageLabel('Soittopyyntö','Återuppringning','Callback')],['order_status',languageLabel('Tilaustilanne','Orderstatus','Order status')],['complaint',languageLabel('Reklamaatio','Reklamation','Complaint')],['contact',languageLabel('Yhteydenotto','Kontakt','Contact')]],'',()=>{});
      conditionLabel.appendChild(requestType);
      const languageField=el('label','native-label',languageLabel('Asiakkaan kieli','Kundens språk','Customer language'));
      const conditionLanguage=select([['',any],['fi','Suomi'],['sv','Svenska'],['en','English']],'',()=>{});
      languageField.appendChild(conditionLanguage);
      const priorityField=el('label','native-label',languageLabel('Kiireellisyys','Prioritet','Priority'));
      const priority=select([['',any],['normal',languageLabel('Normaali','Normal','Normal')],['urgent',languageLabel('Kiireellinen','Brådskande','Urgent')]],'',()=>{});
      priorityField.appendChild(priority);
      const additionalLabel=el('label','native-label',languageLabel('Toinen vaihe (valinnainen)','Andra steg (valfritt)','Second step (optional)'));
      const additional=select([['',languageLabel('Ei toista vaihetta','Inget andra steg','No second step')],['create_task',t.flowsTask],['open_ticket',t.flowsTicket],['request_approval',t.flowsApproval]],'',()=>{});
      additionalLabel.appendChild(additional);
      form.append(nameLabel,triggerLabel,conditionLabel,languageField,priorityField,actionLabel,additionalLabel,purposeLabel,dueLabel,
        button(t.flowsCreate));
      form.addEventListener('submit',event=>{
        event.preventDefault();
        const item={type:action.value,title:name.value.trim()};
        if(item.type==='create_task')item.dueHours=Number(due.value);
        if(item.type==='request_approval')item.purpose=purpose.value;
        const conditions={};
        if(requestType.value)conditions.request_type=requestType.value;
        if(conditionLanguage.value)conditions.language=conditionLanguage.value;
        if(priority.value)conditions.priority=priority.value;
        const actions=[item];
        if(additional.value){
          if(additional.value===action.value){feedback.textContent=languageLabel('Valitse eri toiminto toiseen vaiheeseen.','Välj en annan åtgärd för det andra steget.','Choose a different action for the second step.');return;}
          const next={type:additional.value,title:name.value.trim()};
          if(next.type==='create_task')next.dueHours=Number(due.value);
          if(next.type==='request_approval')next.purpose=purpose.value;
          actions.push(next);
        }
        flowAction('POST',FLOWS,{name:name.value.trim(),trigger:trigger.value,
          conditions,actions});
      });
      content.appendChild(form);
      const list=el('div','native-list');
      for(const workflow of flows.workflows||[]){
        const row=recordCard(workflow.name,[workflow.trigger_key,...Object.entries(workflow.conditions||{}).map(([k,v])=>k+': '+v),(workflow.actions||[]).map(a=>a.type).join(' → ')].filter(Boolean).join(' · '));
        const enabled=button(workflow.enabled?t.flowsDisable:t.flowsEnable,'button');
        enabled.addEventListener('click',()=>{
          if(!idGuard(workflow.id))return;
          if(!workflow.enabled&&!window.confirm(t.flowsConfirmEnable))return;
          flowAction('PATCH',FLOWS+'/'+workflow.id,{enabled:!workflow.enabled});
        });
        row.appendChild(enabled);list.appendChild(row);
      }
      if(!(flows.workflows||[]).length)list.appendChild(el('p','native-empty',t.flowsEmpty));
      list.appendChild(el('h4','native-subtitle',t.flowsApprovals));
      for(const approval of flows.approvals||[]){
        if(approval.status!=='pending')continue;
        const row=recordCard(approval.title,approval.details||approval.purpose);
        const accept=button(t.flowsAcknowledge,'button');
        accept.addEventListener('click',()=>idGuard(approval.id)&&
          flowAction('PATCH',FLOWS+'/approvals/'+approval.id,{status:'acknowledged'}));
        const dismiss=button(t.flowsDismiss,'button');
        dismiss.addEventListener('click',()=>idGuard(approval.id)&&
          flowAction('PATCH',FLOWS+'/approvals/'+approval.id,{status:'dismissed'}));
        row.append(accept,dismiss);list.appendChild(row);
      }
      content.appendChild(list);
      const connect=button(t.webhookSettings,'button');
      connect.addEventListener('click',async()=>{
        if(busy)return;
        busy=true;feedback.textContent=t.loading;
        try{
          const state=await request('GET',API+'/free-webhook');
          const area=el('div','native-list');
          area.appendChild(recordCard(t.webhookEndpoint,
            location.origin+state.endpoint));
          area.appendChild(el('p','native-disclaimer',t.webhookNoCost));
          const rotate=button(t.webhookRotate,'button');
          rotate.addEventListener('click',async()=>{
            if(busy||!window.confirm(t.webhookConfirm))return;
            busy=true;feedback.textContent=t.saving;
            try{
              const result=await request('POST',API+'/free-webhook/rotate',{confirm:true});
              window.prompt(t.webhookOnce,result.signingSecret);
              feedback.textContent=t.saved;
            }catch(error){feedback.textContent=error.message||t.error;}
            finally{busy=false;}
          });
          area.appendChild(rotate);
          if(state.enabled){
            const disable=button(t.webhookDisable,'button');
            disable.addEventListener('click',async()=>{
              if(busy||!window.confirm(t.webhookDisableConfirm))return;
              busy=true;
              try{
                await request('DELETE',API+'/free-webhook',{confirm:true});
                feedback.textContent=t.saved;area.remove();
              }catch(error){feedback.textContent=error.message||t.error;}
              finally{busy=false;}
            });
            area.appendChild(disable);
          }
          content.querySelectorAll('.native-free-webhook-settings').forEach(x=>x.remove());
          const wrap=el('div','native-free-webhook-settings');
          wrap.appendChild(area);content.appendChild(wrap);
          feedback.textContent='';
        }catch(error){feedback.textContent=error.message||t.error;}
        finally{busy=false;}
      });
      content.appendChild(connect);
    }
    const TASKS=API+'/tasks';
    async function loadTasks(){
      try{taskboard=await request('GET',TASKS);feedback.textContent='';render();}
      catch(error){feedback.textContent=error.message||t.error;}
    }
    async function taskAction(method,path,payload){
      if(busy)return;
      busy=true;feedback.textContent=t.saving;
      try{await request(method,path,payload);await loadTasks();feedback.textContent=t.saved;}
      catch(error){feedback.textContent=error.message||t.error;}
      finally{busy=false;}
    }

    const SCHEDULE=API+'/calendar';
    const scheduleDate=value=>{
      try{return new Date(value).toLocaleString(
        document.documentElement.lang||'en',{dateStyle:'medium',timeStyle:'short'}
      );}catch{return String(value||'');}
    };
    async function loadSchedule(){
      try{
        schedule=await request('GET',SCHEDULE);
        try{scheduleNotices=await request('GET',SCHEDULE+'/notices');}
        catch{scheduleNotices=null;}
        feedback.textContent='';render();
      }catch(error){feedback.textContent=error.message||t.error;}
    }
    async function scheduleAction(method,path,payload){
      if(busy)return;
      busy=true;feedback.textContent=t.saving;
      try{
        const result=await request(method,path,payload);
        await loadSchedule();
        const notice=result?.notification?.status;
        feedback.textContent=notice==='sent'
          ? (language==='fi'?'Tallennettu. Asiakkaalle lähetettiin vahvistus.'
            :language==='sv'?'Sparat. Bekräftelsen skickades till kunden.'
            :'Saved. Customer notification sent.')
          :t.saved+' '+t.calendarNotifyManually;
      }catch(error){feedback.textContent=error.message||t.error;}
      finally{busy=false;}
    }

    const INBOX=API+'/inbox';
    async function loadInbox(){
      try{inbox=await request('GET',INBOX);feedback.textContent='';render();}
      catch(error){feedback.textContent=error.message||t.error;}
    }
    async function openInboxThread(id){
      if(!idGuard(id))return;
      selectedThread=id;suggestion=null;
      try{threadDetail=await request('GET',INBOX+'/'+id);feedback.textContent='';render();}
      catch(error){feedback.textContent=error.message||t.error;}
    }
    async function inboxAction(method,path,payload){
      if(busy)return;
      busy=true;feedback.textContent=t.saving;
      try{
        const result=await request(method,path,payload);
        await loadInbox();
        if(selectedThread)await openInboxThread(selectedThread);
        feedback.textContent=path.endsWith('/reply')?t.inboxSent:t.saved;
        if(path.endsWith('/reply')){pendingDeliveryId=null;pendingReplyText='';}
        return result;
      }catch(error){feedback.textContent=error.message||t.error;}
      finally{busy=false;}
    }

    const ZENDESK='/api/app/helpdesk/zendesk';
    async function loadZendesk(){
      const tab=tabs.querySelector('[data-tab="zendesk"]');
      try{
        zendesk=await request('GET',ZENDESK);
        const available=zendesk?.configured===true;
        if(tab){tab.hidden=!available;tab.style.display=available?'':'none';}
        if(!available&&active==='zendesk')active='contacts';
        feedback.textContent='';render();
      }catch(error){
        if(tab){tab.hidden=true;tab.style.display='none';}
        if(active==='zendesk')active='contacts';
        feedback.textContent=error.message||t.error;render();
      }
    }
    async function sendZendesk(method,path,payload){
      if(busy)return;
      busy=true;feedback.textContent=t.saving;
      try{
        const result=await request(method,path,payload);
        if(path.includes('/export')&&result.status!=='sent')
          throw Error(t.zendeskUnknown);
        await loadZendesk();feedback.textContent=t.saved;
      }catch(error){feedback.textContent=error.message||t.error;}
      finally{busy=false;}
    }

    const HELPDESK='/api/app/helpdesk/freshdesk';
    async function loadHelpdesk(){
      try{helpdesk=await request('GET',HELPDESK);feedback.textContent='';render();}
      catch(error){feedback.textContent=error.message||t.error;}
    }
    async function helpdeskAction(method,path,payload){
      if(busy)return;
      busy=true;feedback.textContent=t.saving;
      try{
        const result=await request(method,path,payload);
        if(method==='POST'&&(path===HELPDESK||path===HELPDESK+'/test')&&!result.connected)throw Error(t.badCredential);
        if(path.includes('/export')&&result.status!=='sent')throw Error(t.exportUnknown);
        await loadHelpdesk();feedback.textContent=t.saved;
      }catch(error){feedback.textContent=error.message||t.error;}
      finally{busy=false;}
    }
    async function loadRepair(){
      try{repair=await request('GET',API+'/quality/repair');feedback.textContent='';render();}
      catch(error){feedback.textContent=error.message||t.error;}
    }
    async function loadWebsiteChanges(){
      try{websiteChanges=await request('GET',WEBSITE_REVIEWS);render();}
      catch(error){feedback.textContent=error.message||t.error;}
    }
    async function decideWebsiteChange(id,decision){
      if(!idGuard(id)||busy)return;
      if(decision==='approve'&&!window.confirm(
        language==='fi'?'Hyväksytäänkö tämä verkkosivulta löytynyt tieto botin tietopohjaan?'
        :language==='sv'?'Godkänn den här informationen för botten?'
        :'Approve this website information for the bot knowledge base?'))return;
      busy=true;feedback.textContent=t.saving;
      try{
        await request('POST',WEBSITE_REVIEWS+'/'+id+'/decision',{decision});
        websiteChanges=await request('GET',WEBSITE_REVIEWS);
        feedback.textContent=t.saved;render();
      }catch(error){
        if(error.status===409){
          await loadWebsiteChanges();
          feedback.textContent=language==='fi'?'Ehdotus muuttui tai se on jo käsitelty. Tarkista ajantasaiset ehdotukset.'
            :language==='sv'?'Förslaget har ändrats eller redan behandlats. Kontrollera de aktuella förslagen.'
            :'The proposal changed or was already handled. Check the current proposals.';
        }else feedback.textContent=error.message||t.error;
      }
      finally{busy=false;}
    }
    async function loadQuality(){
      try{
        report=await request('GET',API+'/quality?days='+days);
        try{feedbackSummary=await request('GET',API+'/feedback?days='+days);}
        catch(error){feedbackSummary=null;}
        if(active==='insights'){
          try{
            [conversions,sales]=await Promise.all([
              request('GET',API+'/conversions?days='+days),
              request('GET',API+'/sales?days='+days)
            ]);
          }catch(error){conversions=null;sales=null;feedback.textContent=error.message||t.error;}
        } else if(active==='quality'){
          try{
            [scheduledQuality,capabilityStatus]=await Promise.all([
              request('GET',API+'/quality/scheduled'),
              request('GET',API+'/capability-health')
            ]);
          }catch(error){scheduledQuality=null;capabilityStatus=null;feedback.textContent=error.message||t.error;}
        }
        if((active!=='insights'||conversions)&&(active!=='quality'||scheduledQuality))feedback.textContent='';
        render();
      }catch(error){feedback.textContent=error.message||t.error;}
    }
    async function load(){
      try{data=await request('GET');feedback.textContent='';render();}
      catch(error){feedback.textContent=error.message||t.error;}
    }
    async function perform(method,path,payload){
      if(busy)return;
      busy=true;feedback.textContent=t.saving;
      try{
        await request(method,path,payload);
        if(active==='quality'){await loadQuality();await loadRepair();}
        else if(active==='insights')await loadQuality();
        else await load();
        feedback.textContent=t.saved;
      }
      catch(error){feedback.textContent=error.message||t.error;}
      finally{busy=false;}
    }
    function formFor(kind){
      const form=el('form','native-form');
      if(kind==='contacts'){
        fields(form,[{label:t.name,name:'name',maxlength:120},{label:t.email,name:'email',type:'email',required:false,maxlength:254},
          {label:t.phone,name:'phone',required:false,maxlength:40},{label:t.note,name:'note',required:false,maxlength:1200}]);
        form.addEventListener('submit',event=>{
          event.preventDefault();perform('POST',API+'/contacts',Object.fromEntries(new FormData(form)));
        });
      }else if(kind==='tickets'){
        fields(form,[{label:t.title,name:'title',maxlength:160},
          {label:t.details,name:'details',multiline:true,required:false}]);
        const label=el('label','native-label',t.priority);
        const urgent=select([['normal',t.normal],['urgent',t.urgent]],'normal',()=>{});
        urgent.name='priority';label.appendChild(urgent);form.appendChild(label);
        form.addEventListener('submit',event=>{
          event.preventDefault();perform('POST',API+'/tickets',Object.fromEntries(new FormData(form)));
        });
      }else if(kind==='quotes'){
        fields(form,[{label:t.quantity,name:'quantity',type:'number',min:'0.001',step:'0.001',required:true},
          {label:t.distance,name:'distanceKm',type:'number',min:'0',step:'0.001',required:false},
          {label:t.note,name:'note',maxlength:700,required:false}]);
        form.addEventListener('submit',event=>{
          event.preventDefault();perform('POST',API+'/quotes',Object.fromEntries(new FormData(form)));
        });
      }else if(kind==='docs'){
        fields(form,[{label:t.title,name:'title',maxlength:160},
          {label:t.documentBody,name:'body',multiline:true}]);
        const l=el('label','native-checkbox');
        const check=el('input');check.type='checkbox';check.name='publish';check.required=true;
        l.append(check,document.createTextNode(t.publishConsent));form.appendChild(l);
        form.addEventListener('submit',event=>{
          event.preventDefault();
          perform('POST',API+'/documents',{
            title:form.elements.title.value,body:form.elements.body.value,publish:check.checked
          });
        });
      }
      if(kind!=='rules')form.appendChild(button(kind==='docs'?t.published:t.create));
      return form;
    }
    function recordCard(title,description){
      const box=el('article','native-record');
      box.appendChild(el('strong','native-record-title',title));
      if(description)box.appendChild(el('span','native-record-meta',description));
      return box;
    }

    function qualityMetric(parent,name,value){
      const item=el('article','native-quality-metric');
      item.append(el('span','native-quality-label',name),el('strong','native-quality-value',String(value)));
      parent.appendChild(item);
    }





    function renderTasks(){
      content.replaceChildren(el('p','native-intro',t.tasksIntro),
        el('p','native-disclaimer',t.tasksNoNotifications));
      if(!taskboard){content.appendChild(el('p','native-empty',t.loading));return;}
      const follow=el('section','native-list');
      const fl=(fi,sv,en)=>language==='fi'?fi:language==='sv'?sv:en;
      const manage=button(fl('Automaattinen liidien jälkihoito','Automatisk uppföljning av leads','Automatic lead follow-up'),'button');
      const followBody=el('div','native-list');
      manage.addEventListener('click',async()=>{
        manage.disabled=true;
        try{
          const state=await request('GET',TASKS+'/followup');
          followBody.replaceChildren(el('p','native-disclaimer',fl('Luo automaattinen muistutustehtävä uusista käsittelemättömistä yhteydenotoista. Ei lähetä sähköposteja tai markkinointiviestejä.','Skapar automatiska uppgifter för nya obehandlade förfrågningar. Skickar inga e-post- eller marknadsföringsmeddelanden.','Creates reminder tasks for new unhandled requests. Does not send email or marketing messages.')));
          const delay=select([[24,'24 h'],[48,'48 h'],[72,'72 h'],[168,'7 d']].map(([v,l])=>[String(v),l]),String(state.delayHours||48),()=>{});
          const enabled=el('input');enabled.type='checkbox';enabled.checked=state.enabled===true;
          const enabledLabel=el('label','native-label',fl('Käytössä','Aktiverad','Enabled'));enabledLabel.appendChild(enabled);
          const save=button(fl('Tallenna','Spara','Save'),'button');
          save.addEventListener('click',async()=>{
            if(!window.confirm(fl('Tallennetaanko automaation asetus?','Spara automationsinställningen?','Save the automation setting?')))return;
            save.disabled=true;
            try{await request('PUT',TASKS+'/followup',{enabled:enabled.checked,delayHours:Number(delay.value),confirm:true});feedback.textContent=t.saved;}
            catch(error){feedback.textContent=error.message||t.error;}finally{save.disabled=false;}
          });
          followBody.append(enabledLabel,delay,save);
        }catch(error){feedback.textContent=error.message||t.error;}finally{manage.disabled=false;}
      });
      follow.append(manage,followBody);content.appendChild(follow);
      const campaign=el('section','native-list');
      const campaignManage=button(fl('Tarjousviestit chatissa','Erbjudanden i chatten','Follow-up offers in chat'),'button');
      const campaignBody=el('div','native-list');
      campaignManage.addEventListener('click',async()=>{
        campaignManage.disabled=true;
        try{
          const state=await request('GET',TASKS+'/campaign');
          campaignBody.replaceChildren(el('p','native-disclaimer',fl('Tarjous näkyy aikaisintaan vuorokauden kuluttua erikseen suostuneelle palaavalle kävijälle, kerran kampanjaa kohden. Voimassa 30 päivää. Ei sähköpostilähetystä.','Erbjudandet visas tidigast efter ett dygn för återkommande besökare som samtyckt, en gång per kampanj. Giltigt i 30 dagar. Ingen e-post.','Shown after at least one day to consenting returning visitors, once per campaign. Active for 30 days. No email delivery.')));
          const inputs={};
          for(const [code,label] of [['fi','Suomi'],['sv','Svenska'],['en','English']]){
            const field=el('label','native-label',label);
            const value=el('textarea','native-review-note');value.maxLength=280;value.rows=2;value.value=state.messages?.[code]||'';field.appendChild(value);campaignBody.appendChild(field);inputs[code]=value;
          }
          const enabled=el('input');enabled.type='checkbox';enabled.checked=state.enabled===true;
          const enabledLabel=el('label','native-label',fl('Tarjous aktiivinen','Erbjudande aktivt','Offer active'));enabledLabel.appendChild(enabled);
          const save=button(fl('Tallenna tarjous','Spara erbjudande','Save offer'),'button');
          save.addEventListener('click',async()=>{
            if(!window.confirm(fl('Vahvista tarjousviestin sisältö ja aktivointi.','Bekräfta erbjudandets innehåll och aktivering.','Confirm offer content and activation.')))return;
            save.disabled=true;
            try{await request('PUT',TASKS+'/campaign',{enabled:enabled.checked,messages:Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value])),confirm:true});feedback.textContent=t.saved;}
            catch(error){feedback.textContent=error.message||t.error;}finally{save.disabled=false;}
          });
          campaignBody.append(enabledLabel,save);
        }catch(error){feedback.textContent=error.message||t.error;}finally{campaignManage.disabled=false;}
      });
      campaign.append(campaignManage,campaignBody);content.appendChild(campaign);
      const counts=el('div','native-quality-metrics');
      for(const [name,value] of [
        [t.tasksOpen,taskboard.counts?.open||0],
        [t.tasksOverdue,taskboard.counts?.overdue||0],
        [t.tasksCompleted,taskboard.counts?.completed||0]
      ])qualityMetric(counts,name,value);
      content.appendChild(counts);
      const form=el('form','native-form');
      fields(form,[{label:t.tasksTitle,name:'title',maxlength:160},
        {label:t.tasksDetails,name:'details',required:false,multiline:true,maxlength:1200}]);
      const dueLabel=el('label','native-label',t.tasksDue);
      const due=el('input');due.type='datetime-local';due.name='dueAt';due.required=true;
      dueLabel.appendChild(due);form.appendChild(dueLabel);
      const priorityLabel=el('label','native-label',t.priority);
      const priority=select([['normal',t.tasksNormal],['urgent',t.tasksUrgent]],'normal',()=>{});
      priorityLabel.appendChild(priority);form.appendChild(priorityLabel);
      form.appendChild(button(t.tasksCreate));
      form.addEventListener('submit',event=>{
        event.preventDefault();
        const value=new Date(due.value);
        if(!Number.isFinite(value.getTime())||value.getTime()<=Date.now()){
          feedback.textContent=t.calendarInvalidDates;return;
        }
        taskAction('POST',TASKS,{
          title:form.elements.title.value,details:form.elements.details.value,
          dueAt:value.toISOString(),priority:priority.value
        });
      });
      content.appendChild(form);
      const list=el('div','native-list');
      const upcoming=taskboard.tasks||[];
      for(const item of upcoming){
        const isLate=item.status==='open'&&new Date(item.due_at).getTime()<Date.now();
        const card=recordCard(item.title,
          t.tasksDue+': '+scheduleDate(item.due_at)+' · '+
          (item.priority==='urgent'?t.tasksUrgent:t.tasksNormal)+
          (isLate?' · '+t.tasksLate:''));
        if(item.details)card.appendChild(el('p','native-record-meta',item.details));
        const change=button(item.status==='open'?t.tasksDone:t.tasksReopen,'button');
        change.addEventListener('click',()=>{
          if(!idGuard(item.id))return;
          taskAction('PATCH',TASKS+'/'+item.id,{
            status:item.status==='open'?'done':'open'
          });
        });
        card.appendChild(change);list.appendChild(card);
      }
      if(!upcoming.length)list.appendChild(el('p','native-empty',t.tasksEmpty));
      content.appendChild(list);
    }

    function renderSchedule(){
      content.replaceChildren(el('p','native-intro',t.calendarIntro),
        el('p','native-disclaimer',language==='fi'
          ?'Ulkoisia kalentereita ei päivitetä. Hyväksytyn varauksen sähköposti-ilmoitusta yritetään vain, jos lähetyspalvelu ja asiakkaan osoite ovat käytettävissä. Tarkista toimitustila alta ja ilmoita tarvittaessa erikseen.'
          :language==='sv'
            ?'Externa kalendrar uppdateras inte. E-postmeddelanden efter godkännande försöks endast om e-posttjänsten och kundens adress är tillgängliga. Kontrollera leveransstatusen och meddela kunden separat vid behov.'
            :'External calendars are not updated. An email notice is attempted only after approval and when customer email and delivery are available. Check delivery status and contact the customer separately when needed.'));
      if(!schedule){content.appendChild(el('p','native-empty',t.loading));return;}
      const notices=scheduleNotices?.notices||[];
      if(notices.length){
        const section=el('section','native-list');
        section.appendChild(el('h4','native-subtitle',language==='fi'?'Vahvistusviestien toimitus'
          :language==='sv'?'Leverans av bokningsmeddelanden'
          :'Booking notification delivery'));
        for(const notice of notices.slice(0,8)){
          const state=notice.status==='sent'
            ?(language==='fi'?'Lähetetty':language==='sv'?'Skickad':'Sent')
            :(language==='fi'?'Vaatii erillisen asiakasilmoituksen'
              :language==='sv'?'Meddela kunden separat':'Notify the customer separately');
          section.appendChild(recordCard(String(notice.kind||'')+' · '+state,
            String(notice.created_at||'').slice(0,16)));
        }
        content.appendChild(section);
      }
      const addForm=el('form','native-form');
      const startLabel=el('label','native-label',t.calendarStart);
      const endLabel=el('label','native-label',t.calendarEnd);
      const start=el('input');start.type='datetime-local';start.required=true;
      const end=el('input');end.type='datetime-local';end.required=true;
      startLabel.appendChild(start);endLabel.appendChild(end);
      addForm.append(startLabel,endLabel,button(t.calendarAddSlot));
      addForm.addEventListener('submit',event=>{
        event.preventDefault();
        const a=new Date(start.value),b=new Date(end.value);
        if(!Number.isFinite(a.getTime())||!Number.isFinite(b.getTime())||
          a.getTime()<=Date.now()||b.getTime()<=a.getTime()||b-a>24*60*60*1000){
          feedback.textContent=t.calendarInvalidDates;return;
        }
        scheduleAction('POST','/api/app/booking-slots/generate',{
          slots:[{start:a.toISOString(),end:b.toISOString()}]
        });
      });
      content.appendChild(addForm);
      const pending=el('div','native-list');
      pending.appendChild(el('h4','native-subtitle',t.calendarPending));
      for(const item of schedule.pending||[]){
        const requested=item.requestedSlot||{};
        const info=[
          item.customerName||'',item.contact||'',
          scheduleDate(requested.startsAt)+' – '+scheduleDate(requested.endsAt),
          t.calendarDuration+': '+String(item.serviceCapacity?.durationMinutes||'?')+' '+t.calendarMinutes
        ].filter(Boolean).join(' · ');
        const card=recordCard(item.customerName||t.calendarPending,info);
        const note=el('textarea','native-review-note');note.maxLength=600;note.rows=2;
        note.placeholder=t.calendarNote;note.setAttribute('aria-label',t.calendarNote);
        card.appendChild(note);
        // A service without an approved duration formula needs an explicit
        // employee-verified number of minutes before a slot can be reserved.
        let manualDuration=null;
        if(item.serviceCapacity?.manualVerificationRequired===true){
          manualDuration=el('input','native-manual-duration');
          manualDuration.type='number';manualDuration.min='1';manualDuration.max='1440';
          manualDuration.step='1';manualDuration.required=true;
          manualDuration.placeholder=t.calendarDuration+' ('+t.calendarMinutes+')';
          manualDuration.setAttribute('aria-label',t.calendarDuration+' ('+t.calendarMinutes+')');
          card.appendChild(manualDuration);
          card.appendChild(el('p','native-disclaimer',
            language==='fi'?'Tarkista työn kesto ja henkilöstö ennen vahvistamista. Kirjaa tarkistus päätöksen lisätietoihin.'
            :language==='sv'?'Kontrollera arbetets längd och personal före bekräftelse. Dokumentera kontrollen i anteckningen.'
            :'Verify the duration and staff availability before confirming. Document the check in the decision note.'));
        }
        const confirm=button(t.calendarConfirm,'button');
        if(item.canConfirm===false){
          confirm.disabled=true;
          card.appendChild(el('p','native-disclaimer',
            item.reason==='requested_time_expired'
              ?(language==='fi'?'Toivottu aika on jo mennyt. Pyydä asiakkaalta uusi aika.'
                :language==='sv'?'Den önskade tiden har passerat. Be kunden välja en ny tid.'
                :'The requested time has passed. Ask the customer to choose a new time.')
              :(language==='fi'?'Varausta ei voi vahvistaa ilman tarkistettua ajankohtaa ja työaikaa.'
                :language==='sv'?'Bokningen kräver en verifierad tid och arbetslängd.'
                :'A verified start time and service duration are required.')));
        }
        if(Array.isArray(item.suggestedAlternatives)&&item.suggestedAlternatives.length){
          const label=language==='fi'?'Mahdollisia vaihtoehtoisia aikoja'
            :language==='sv'?'Möjliga alternativa tider':'Possible alternative times';
          const proposal=item.suggestedAlternatives.map(slot=>
            scheduleDate(slot.startsAt)+' – '+scheduleDate(slot.endsAt)).join(' · ');
          card.appendChild(el('p','native-disclaimer',label+': '+proposal+'. '+(
            language==='fi'?'Tarkista ja sovi asiakkaan kanssa ennen vahvistusta.'
            :language==='sv'?'Kontrollera och kom överens med kunden innan bekräftelse.'
            :'Verify and agree with the customer before confirming.')));
        }
        confirm.addEventListener('click',()=>{
          if(!idGuard(item.id))return;
          if(manualDuration && (!Number.isInteger(Number(manualDuration.value))||
            Number(manualDuration.value)<1||Number(manualDuration.value)>1440||
            note.value.trim().length<8)){
            feedback.textContent=language==='fi'
              ?'Anna tarkistettu työn kesto (1–1440 min) ja vähintään 8 merkin perustelu.'
              :language==='sv'
                ?'Ange verifierad längd (1–1440 min) och en motivering på minst 8 tecken.'
                :'Enter a verified duration (1–1440 min) and a note of at least 8 characters.';
            return;
          }
          if(!window.confirm(t.calendarConfirmPrompt))return;
          scheduleAction('POST',SCHEDULE+'/requests/'+item.id+'/decision',{
            decision:'confirm',note:note.value,
            ...(manualDuration?{durationMinutes:Number(manualDuration.value)}:{})
          });
        });
        const reject=button(t.calendarReject,'button');
        reject.addEventListener('click',()=>{
          if(!idGuard(item.id)||!window.confirm(t.calendarRejectPrompt))return;
          scheduleAction('POST',SCHEDULE+'/requests/'+item.id+'/decision',{
            decision:'reject',note:note.value
          });
        });
        card.append(confirm,reject);pending.appendChild(card);
      }
      if(!schedule.pending?.length)pending.appendChild(el('p','native-empty',t.calendarNoRequests));
      content.appendChild(pending);
      const events=el('div','native-list');
      events.appendChild(el('h4','native-subtitle',t.calendarConfirmed));
      for(const item of schedule.events||[]){
        const card=recordCard(scheduleDate(item.starts_at)+' – '+scheduleDate(item.ends_at),
          (item.status==='confirmed'?t.calendarStatusBooked:t.calendarStatusCancelled)
          +' · '+t.calendarDuration+': '+item.required_minutes+' '+t.calendarMinutes);
        if(item.status==='confirmed'){
          const cancel=button(t.calendarCancel,'button');
          cancel.addEventListener('click',()=>{
            if(idGuard(item.id)&&window.confirm(language==='fi'
              ?'Perutaanko varaus? Tarkista peruutusilmoituksen toimitustila ja ilmoita asiakkaalle tarvittaessa erikseen.'
              :language==='sv'?'Avboka? Kontrollera meddelandets leveransstatus och meddela kunden separat vid behov.'
                :'Cancel this reservation? Check the notification delivery status and contact the customer separately if needed.'))
              scheduleAction('POST',SCHEDULE+'/events/'+item.id+'/cancel');
          });
          card.appendChild(cancel);
        }
        events.appendChild(card);
      }
      if(!schedule.events?.length)events.appendChild(el('p','native-empty',t.calendarNoEvents));
      content.appendChild(events);
      const slots=el('div','native-list');
      slots.appendChild(el('h4','native-subtitle',t.calendarAvailable));
      const upcoming=(schedule.slots||[]).filter(x=>x.status==='open');
      for(const slot of upcoming){
        const card=recordCard(scheduleDate(slot.starts_at)+' – '+scheduleDate(slot.ends_at),
          t.calendarStatusOpen);
        const remove=button(t.remove,'button');
        remove.addEventListener('click',()=>{
          if(idGuard(slot.id))
            scheduleAction('DELETE','/api/app/booking-slots/'+slot.id);
        });
        card.appendChild(remove);slots.appendChild(card);
      }
      if(!upcoming.length)slots.appendChild(el('p','native-empty',t.calendarNoSlots));
      content.appendChild(slots);
    }

    function renderInbox(){
      content.replaceChildren(el('p','native-intro',t.inboxIntro));
      if(!inbox){content.appendChild(el('p','native-empty',t.loading));return;}
      if(!selectedThread){
        const list=el('div','native-list');
        for(const item of inbox.threads||[]){
          const card=recordCard((item.source_channel||'website')+' · '+(item.language||'fi'),
            item.preview||t.inboxNoMessages);
          const status=el('span','native-record-state',
            item.status==='closed'?t.inboxStatusClosed:t.inboxStatusOpen);
          const open=button(t.inboxOpen,'button');
          open.addEventListener('click',()=>openInboxThread(item.id));
          card.append(status,open);list.appendChild(card);
        }
        if(!inbox.threads?.length)list.appendChild(el('p','native-empty',t.inboxEmpty));
        content.appendChild(list);return;
      }
      const goBack=button(t.inboxBack,'button');
      goBack.addEventListener('click',()=>{selectedThread=null;threadDetail=null;suggestion=null;render();});
      content.appendChild(goBack);
      if(!threadDetail){content.appendChild(el('p','native-empty',t.loading));return;}
      const thread=threadDetail.thread||{};
      content.appendChild(el('h4','native-subtitle',
        String(thread.source_channel||'website')+' · '+
        (thread.status==='closed'?t.inboxStatusClosed:t.inboxStatusOpen)));
      // Factual transcript extract, not an AI guess or a confirmed resolution.
      if(threadDetail.handoffBrief){
        const brief=threadDetail.handoffBrief;
        const local=(fi,sv,en)=>language==='fi'?fi:language==='sv'?sv:en;
        const panel=el('section','native-handoff-brief');
        panel.appendChild(el('strong','native-record-title',local(
          'Yhteenveto työntekijälle','Sammanfattning för medarbetaren','Human handoff brief')));
        if(brief.lastCustomerMessage)
          panel.appendChild(recordCard(local('Viimeisin asiakkaan viesti','Senaste kundmeddelande','Latest customer message'),
            brief.lastCustomerMessage));
        if(brief.previousCustomerMessages?.length)
          panel.appendChild(recordCard(local('Aiemmat asiakkaan viestit','Tidigare kundmeddelanden','Earlier customer messages'),
            brief.previousCustomerMessages.join(' · ')));
        if(brief.lastRecordedReply)
          panel.appendChild(recordCard(local('Viimeisin kirjattu vastaus','Senaste registrerade svar','Last recorded reply'),
            brief.lastRecordedReply));
        panel.appendChild(el('p','native-disclaimer',local(
          'Kooste perustuu tallennettuihin viesteihin. Tarkista faktat, hinta ja varaustilanne ennen vastaamista.',
          'Sammanfattningen bygger på sparade meddelanden. Kontrollera fakta, pris och bokning före svar.',
          'Extracted from recorded messages. Verify facts, prices and booking status before replying.')));
        content.appendChild(panel);
      }
      const memPanel=el('section','native-list');
      const memLocal=(fi,sv,en)=>language==='fi'?fi:language==='sv'?sv:en;
      const memOpen=button(memLocal('Asiakkaan muut keskustelut','Kundens andra samtal','Customer history across channels'),'button');
      const memBody=el('div','native-list');
      const memId=selectedThread;
      async function showMemory(){
        memOpen.disabled=true;
        try{
          const data=await request('GET',INBOX+'/'+memId+'/memory');
          if(selectedThread!==memId)return;
          memBody.replaceChildren(el('p','native-disclaimer',memLocal('Yhdistä vain varmasti saman asiakkaan keskustelut. Historia näkyy vain yrityksen hallinnassa.','Koppla endast samtal som säkert tillhör samma kund. Historiken visas bara i företagets administration.','Link only confirmed conversations with the same customer. History is private to the business dashboard.')));
          const picker=select([['',memLocal('Valitse CRM-asiakas','Välj CRM-kund','Choose CRM customer')],...(data.contacts||[]).map(c=>[c.id,[c.name,c.email||c.phone].filter(Boolean).join(' · ')])],data.contact?.id||'',()=>{});
          const link=button(memLocal('Tallenna yhteys','Spara koppling','Save link'),'button');
          link.addEventListener('click',async()=>{
            if(!picker.value||!idGuard(picker.value)||!window.confirm(memLocal('Oletko varmistanut, että tämä on sama asiakas?','Har du verifierat att det är samma kund?','Have you verified that this is the same customer?')))return;
            link.disabled=true;
            try{await request('PUT',INBOX+'/'+memId+'/memory',{contactId:picker.value,confirm:true});await showMemory();}
            catch(error){feedback.textContent=error.message||t.error;}finally{link.disabled=false;}
          });
          memBody.append(picker,link);
          if(data.contact){
            const unlink=button(memLocal('Poista yhteys','Ta bort koppling','Unlink customer'),'button');
            unlink.addEventListener('click',async()=>{
              if(!window.confirm(memLocal('Poista keskustelun asiakasyhteys?','Ta bort kundkopplingen?','Remove this customer link?')))return;
              unlink.disabled=true;
              try{await request('PUT',INBOX+'/'+memId+'/memory',{contactId:null,confirm:true});await showMemory();}
              catch(error){feedback.textContent=error.message||t.error;}finally{unlink.disabled=false;}
            });
            memBody.appendChild(unlink);
          }
          for(const m of data.messages||[])memBody.appendChild(recordCard((m.source_channel||'')+' · '+(m.role||'')+' · '+String(m.created_at||'').slice(0,10),m.message||''));
          if(!(data.messages||[]).length)memBody.appendChild(el('p','native-empty',memLocal('Ei linkitettyjä muita viestejä.','Inga andra kopplade meddelanden.','No other linked messages.')));
        }catch(error){feedback.textContent=error.message||t.error;}finally{memOpen.disabled=false;}
      }
      memOpen.addEventListener('click',showMemory);
      memPanel.append(memOpen,memBody);content.appendChild(memPanel);
      const statusButton=button(thread.status==='closed'?t.inboxReopen:t.inboxMarkClosed,'button');
      statusButton.addEventListener('click',()=>inboxAction('PATCH',INBOX+'/'+selectedThread+'/status',{
        status:thread.status==='closed'?'open':'closed'
      }));
      content.appendChild(statusButton);
      const messages=el('div','native-inbox-messages');
      for(const message of threadDetail.messages||[]){
        const card=el('article','native-inbox-message');
        card.append(el('strong','native-record-title',String(message.role||'')),
          el('p','native-inbox-text',message.message||''));
        messages.appendChild(card);
      }
      if(!threadDetail.messages?.length)messages.appendChild(el('p','native-empty',t.inboxNoMessages));
      content.appendChild(messages);
      const source=button(t.inboxSuggestion,'button');
      source.addEventListener('click',async()=>{
        try{const r=await request('GET',INBOX+'/'+selectedThread+'/suggestion');
          suggestion=r.suggestion||null;feedback.textContent=suggestion?'':t.inboxNoSuggestion;
          render();
        }catch(error){feedback.textContent=error.message||t.error;}
      });
      content.appendChild(source);
      const replyForm=el('form','native-inbox-reply');
      const label=el('label','native-label',t.inboxMessage);
      const input=el('textarea','native-review-note');
      input.rows=4;input.maxLength=4000;input.required=true;
      input.setAttribute('aria-label',t.inboxMessage);
      input.value=threadDetail.draft?.text||'';
      label.appendChild(input);replyForm.appendChild(label);
      if(suggestion){
        const evidence=el('div','native-inbox-evidence');
        evidence.append(el('strong','native-record-title',suggestion.sourceTitle),
          el('p','native-inbox-text',suggestion.suggestedText),
          el('p','native-disclaimer',t.inboxSuggestionWarning));
        const use=button(t.inboxUseSuggestion,'button');use.addEventListener('click',()=>{
          input.value=suggestion.suggestedText;input.focus();
        });
        evidence.appendChild(use);content.appendChild(evidence);
      }
      const controls=el('div','native-inbox-actions');
      const save=button(t.inboxSaveDraft,'button');
      save.addEventListener('click',()=>inboxAction('PUT',INBOX+'/'+selectedThread+'/draft',{text:input.value}));
      controls.appendChild(save);
      if(thread.canDeliverWithinRespondo&&thread.status!=='closed'){
        const send=button(t.inboxReply,'submit');controls.appendChild(send);
        replyForm.addEventListener('submit',event=>{
          event.preventDefault();if(busy)return;
          const value=input.value.trim();
          if(!value)return;
          if(value!==pendingReplyText||!pendingDeliveryId){
            pendingDeliveryId=crypto.randomUUID();pendingReplyText=value;
          }
          inboxAction('POST',INBOX+'/'+selectedThread+'/reply',{
            deliveryId:pendingDeliveryId,text:value
          });
        });
      }else if(thread.source_channel==='email'&&thread.status!=='closed'){
        const send=button(t.inboxMailReply,'button');
        send.addEventListener('click',async()=>{
          if(busy)return;
          const value=input.value.trim();
          if(!value||!window.confirm(t.inboxMailConfirm))return;
          if(value!==pendingReplyText||!pendingDeliveryId){
            pendingDeliveryId=crypto.randomUUID();pendingReplyText=value;
          }
          busy=true;feedback.textContent=t.saving;
          try{
            const result=await request('POST',INBOX+'/'+selectedThread+'/mail-reply',{
              deliveryId:pendingDeliveryId,text:value,approved:true
            });
            feedback.textContent=result.status==='sent'?t.inboxMailSent:t.inboxMailUnknown;
            if(result.status==='sent'){pendingDeliveryId=null;pendingReplyText='';}
          }catch(error){
            feedback.textContent=error.message||t.inboxMailUnknown;
          }finally{busy=false;}
        });
        controls.appendChild(send);
        replyForm.appendChild(el('p','native-disclaimer',t.inboxSuggestionWarning));
      }else if(['whatsapp','instagram','facebook'].includes(thread.source_channel)&&thread.status!=='closed'){
        const send=button(t.inboxMetaReply,'button');
        send.addEventListener('click',async()=>{
          if(busy)return;
          const value=input.value.trim();
          if(!value||!window.confirm(t.inboxMetaConfirm))return;
          if(value!==pendingReplyText||!pendingDeliveryId){
            pendingDeliveryId=crypto.randomUUID();pendingReplyText=value;
          }
          busy=true;feedback.textContent=t.saving;
          try{
            const result=await request('POST',INBOX+'/'+selectedThread+'/meta-reply',{
              deliveryId:pendingDeliveryId,text:value,approved:true
            });
            feedback.textContent=result.status==='sent'?t.inboxMetaSent:t.inboxMetaUnknown;
            if(result.status==='sent'){pendingDeliveryId=null;pendingReplyText='';}
          }catch(error){feedback.textContent=error.message||t.inboxMetaUnknown;}
          finally{busy=false;}
        });
        controls.appendChild(send);
        replyForm.appendChild(el('p','native-disclaimer',t.inboxSuggestionWarning));
      }else{
        replyForm.appendChild(el('p','native-disclaimer',
          thread.canDeliverWithinRespondo?t.inboxStatusClosed:t.inboxExternalOnly));
      }
      replyForm.appendChild(controls);content.appendChild(replyForm);
      const noteForm=el('form','native-inbox-note');
      const noteLabel=el('label','native-label',t.inboxNewNote);
      const note=el('textarea','native-review-note');note.required=true;note.maxLength=1200;
      note.rows=2;note.setAttribute('aria-label',t.inboxNewNote);
      noteLabel.appendChild(note);noteForm.append(noteLabel,button(t.inboxNoteSave));
      noteForm.addEventListener('submit',event=>{
        event.preventDefault();if(!note.value.trim())return;
        inboxAction('POST',INBOX+'/'+selectedThread+'/notes',{note:note.value});
      });
      content.appendChild(noteForm);
      if(threadDetail.notes?.length){
        content.appendChild(el('h4','native-subtitle',t.inboxNotes));
        for(const item of threadDetail.notes)content.appendChild(recordCard(item.note,''));
      }
    }

    function renderZendesk(){
      content.replaceChildren(el('p','native-intro',t.zendeskIntro));
      if(!zendesk){content.appendChild(el('p','native-empty',t.loading));return;}
      content.appendChild(el('h4','native-subtitle',
        zendesk.connected?t.zendeskConnected+': '+zendesk.subdomain+'.zendesk.com':t.zendeskDisconnected));
      content.appendChild(el('p','native-disclaimer',t.zendeskScope));
      if(!zendesk.configured){
        content.appendChild(el('p','native-disclaimer',t.zendeskNotConfigured));
      }else if(!zendesk.connected){
        const form=el('form','native-form');
        fields(form,[{label:t.zendeskDomain,name:'subdomain',maxlength:63}]);
        form.appendChild(button(t.zendeskAuthorize));
        form.addEventListener('submit',async event=>{
          event.preventDefault();if(busy)return;
          busy=true;feedback.textContent=t.saving;
          try{
            const r=await request('POST',ZENDESK+'/start',{
              subdomain:form.elements.subdomain.value
            });
            const uri=new URL(r.authorizationUrl);
            if(uri.protocol!=='https:'||!uri.hostname.endsWith('.zendesk.com')||
              uri.pathname!=='/oauth/authorizations/new')
              throw Error(t.zendeskStartError);
            window.location.assign(uri.toString());
          }catch(error){feedback.textContent=error.message||t.zendeskStartError;busy=false;}
        });
        content.appendChild(form);
      }else{
        const disconnect=button(t.zendeskDisconnect,'button');
        disconnect.addEventListener('click',()=>{
          if(window.confirm(t.zendeskDisconnectConfirm))sendZendesk('DELETE',ZENDESK);
        });
        content.appendChild(disconnect);
      }
      content.appendChild(el('p','native-disclaimer',t.zendeskHelp));
      if(!zendesk.connected||!data?.tickets?.length)return;
      const audit=new Map((zendesk.exports||[]).map(x=>[x.native_ticket_id,x]));
      const list=el('div','native-list');
      list.appendChild(el('h4','native-subtitle',t.tickets));
      for(const ticket of data.tickets){
        const card=recordCard(ticket.title,ticket.details);
        const prior=audit.get(ticket.id);
        if(prior){
          card.appendChild(el('span','native-record-state',
            prior.status==='sent'?t.zendeskSent+' #'+prior.external_ticket_id:t.zendeskUnknown));
        }else{
          const form=el('form','native-helpdesk-export');
          const email=el('input','native-review-note');
          email.type='email';email.required=true;email.maxLength=254;
          email.placeholder=t.requesterEmail;email.setAttribute('aria-label',t.requesterEmail);
          const label=el('label','native-checkbox');
          const consent=el('input');consent.type='checkbox';consent.required=true;
          label.append(consent,document.createTextNode(t.zendeskExportConsent));
          form.append(email,label,button(t.zendeskSend));
          form.addEventListener('submit',event=>{
            event.preventDefault();
            if(!idGuard(ticket.id)||!consent.checked)return;
            sendZendesk('POST',ZENDESK+'/tickets/'+ticket.id+'/export',
              {requesterEmail:email.value,approved:true});
          });
          card.appendChild(form);
        }
        list.appendChild(card);
      }
      content.appendChild(list);
    }

    function renderHelpdesk(){
      content.replaceChildren(el('p','native-intro',t.helpdeskIntro));
      if(!helpdesk){content.appendChild(el('p','native-empty',t.loading));return;}
      content.appendChild(el('h4','native-subtitle',
        helpdesk.connected ? (t.connected+': '+helpdesk.subdomain+'.freshdesk.com') : t.notConnected));
      const connection=el('form','native-form');
      fields(connection,[{label:t.subdomain,name:'subdomain',required:true,maxlength:63},
        {label:t.apiKey,name:'apiKey',required:true,maxlength:512}]);
      connection.elements.subdomain.value=helpdesk.subdomain||'';
      connection.elements.apiKey.type='password';
      connection.elements.apiKey.autocomplete='new-password';
      connection.appendChild(button(t.connect));
      connection.addEventListener('submit',event=>{
        event.preventDefault();
        helpdeskAction('POST',HELPDESK,{
          subdomain:connection.elements.subdomain.value,apiKey:connection.elements.apiKey.value
        });
        connection.elements.apiKey.value='';
      });
      content.appendChild(connection);
      if(helpdesk.connected){
        const actions=el('div','native-quality-toolbar');
        const test=button(t.test,'button');
        test.addEventListener('click',()=>helpdeskAction('POST',HELPDESK+'/test'));
        const disconnect=button(t.disconnect,'button');
        disconnect.addEventListener('click',()=>{
          if(window.confirm(t.confirmDisconnect))helpdeskAction('DELETE',HELPDESK);
        });
        actions.append(test,disconnect);content.appendChild(actions);
      }
      if(!data?.tickets?.length)return;
      const audit=new Map((helpdesk.exports||[]).map(x=>[x.native_ticket_id,x]));
      const list=el('div','native-list');
      list.appendChild(el('h4','native-subtitle',t.tickets));
      for(const item of data.tickets){
        const record=recordCard(item.title,item.details);
        const previous=audit.get(item.id);
        if(previous){
          record.appendChild(el('span','native-record-state',
            previous.status==='sent'?t.exported+' #'+previous.external_ticket_id:t.exportUnknown));
        }else if(helpdesk.connected){
          const form=el('form','native-helpdesk-export');
          const email=el('input','native-review-note');
          email.type='email';email.required=true;email.maxLength=254;
          email.placeholder=t.requesterEmail;email.setAttribute('aria-label',t.requesterEmail);
          const consent=el('label','native-checkbox');
          const checked=el('input');checked.type='checkbox';checked.required=true;
          consent.append(checked,document.createTextNode(t.exportApproval));
          form.append(email,consent,button(t.sendTicket));
          form.addEventListener('submit',event=>{
            event.preventDefault();
            if(!idGuard(item.id)||!checked.checked)return;
            helpdeskAction('POST',HELPDESK+'/tickets/'+item.id+'/export',
              {requesterEmail:email.value,approved:true});
          });
          record.appendChild(form);
        }
        list.appendChild(record);
      }
      content.appendChild(list);
    }


    function renderRepairSuggestions(){
      const block=el('section','native-quality-repair');
      block.append(el('h4','native-subtitle',t.repairTitle),
        el('p','native-disclaimer',t.repairIntro));
      const fixes=repair?.suggestions||[];
      if(!repair){block.appendChild(el('p','native-empty',t.loading));return block;}
      if(!fixes.length)block.appendChild(el('p','native-empty',t.repairNoCandidates));
      for(const item of fixes){
        const card=recordCard(item.question,t.repairQuality);
        const form=el('form','native-quality-repair-form');
        const question=el('label','native-label',t.repairQuestion);
        const questionInput=el('input','native-review-question');
        questionInput.type='text';questionInput.required=true;questionInput.minLength=9;questionInput.maxLength=180;
        questionInput.value=item.question;questionInput.setAttribute('aria-label',t.repairQuestion);
        question.appendChild(questionInput);
        const source=el('label','native-label',t.repairSource);
        const dropdown=select(item.candidates.map(c=>[c.sourceId,c.title]),
          item.candidates[0]?.sourceId||'',()=>refreshEvidence());
        source.appendChild(dropdown);
        const evidence=el('p','native-repair-evidence');
        function refreshEvidence(){
          const selected=item.candidates.find(c=>c.sourceId===dropdown.value);
          evidence.textContent=selected?selected.excerpt:'';
        }
        refreshEvidence();
        const approval=el('label','native-checkbox');
        const checkbox=el('input');checkbox.type='checkbox';checkbox.required=true;
        approval.append(checkbox,document.createTextNode(t.repairConfirm));
        form.append(question,source,evidence,approval,button(t.repairApprove));
        form.addEventListener('submit',event=>{
          event.preventDefault();
          if(!checkbox.checked||!idGuard(item.conversationId)||!idGuard(dropdown.value))return;
          perform('POST',API+'/quality/repair',{
            conversationId:item.conversationId,
            sourceId:dropdown.value,
            question:questionInput.value,
            approved:true
          });
        });
        card.appendChild(form);block.appendChild(card);
      }
      const approved=repair?.approved||[];
      if(approved.length){
        block.appendChild(el('h4','native-subtitle',t.repairApproved));
        for(const x of approved.slice(0,30))
          block.appendChild(recordCard(x.question,''));
      }
      block.appendChild(el('p','native-disclaimer',t.repairNote));
      return block;
    }

    function addEvidenceInspector(card,conversationId){
      if(!idGuard(conversationId))return;
      const wrap=el('div','native-answer-evidence');
      const open=button(language==='fi'?'Tarkista vastauksen lähteet':
        language==='sv'?'Granska svarets källor':'Inspect answer sources','button');
      const details=el('div','native-answer-evidence-details');
      open.addEventListener('click',async()=>{
        open.disabled=true;details.textContent=t.loading;
        try{
          const result=await request('GET',API+'/quality/evidence/'+conversationId);
          details.replaceChildren();
          details.appendChild(el('p','native-disclaimer',language==='fi'
            ?'Tallennettuja lähteitä: '+result.sourceIdsRecorded+' · Nyt hyväksyttyjä: '+result.currentlyApprovedSources.length
            :language==='sv'
            ?'Registrerade källor: '+result.sourceIdsRecorded+' · Godkända nu: '+result.currentlyApprovedSources.length
            :'Recorded sources: '+result.sourceIdsRecorded+' · Currently approved: '+result.currentlyApprovedSources.length));
          if(!result.currentlyApprovedSources?.length)
            details.appendChild(el('p','native-disclaimer',language==='fi'
              ?'Hyväksyttyä lähdettä ei löytynyt. Älä oleta, että vastaus on tarkistettu.'
              :language==='sv'?'Ingen godkänd källa hittades. Svaret är inte verifierat.'
              :'No approved source was found. The answer is not independently verified.'));
          for(const source of result.currentlyApprovedSources||[]){
            const item=recordCard(source.title,
              (source.excerpt||'')+(source.lastVerifiedAt
                ?' · '+String(source.lastVerifiedAt).slice(0,10):''));
            // Treat source URLs as untrusted, and never navigate to javascript:.
            if(source.sourceUrl){
              try{
                const parsed=new URL(source.sourceUrl);
                if(['http:','https:'].includes(parsed.protocol)){
                  const link=el('a','native-source-link',language==='fi'?'Avaa lähde':
                    language==='sv'?'Visa källan':'Open source');
                  link.href=parsed.href;link.target='_blank';link.rel='noopener noreferrer';
                  item.appendChild(link);
                }
              }catch{}
            }
            details.appendChild(item);
          }
          details.appendChild(el('p','native-disclaimer',language==='fi'
            ?'Lähdeviitteet ovat tallennushetken tunnisteita, joita verrataan nykyiseen hyväksyttyyn tietopohjaan. Ne eivät todista vastauksen oikeellisuutta.'
            :language==='sv'
            ?'Käll-ID:n jämförs med nuvarande godkända fakta; de garanterar inte ett korrekt svar.'
            :'Recorded IDs are matched to currently approved sources, not a historical snapshot or a guarantee of correctness.'));
        }catch(error){details.textContent=error.message||t.error;}
        finally{open.disabled=false;}
      });
      wrap.append(open,details);card.appendChild(wrap);
    }
    function renderQualityCenter(){
      const isQuality=active==='quality';
      content.replaceChildren(el('p','native-intro',isQuality?t.qualityIntro:t.insightsIntro));
      if(isQuality){
        const run=button(t.freeQualityRun,'button');
        run.addEventListener('click',async()=>{
          if(busy)return;
          busy=true;feedback.textContent=t.loading;
          try{
            const examples=await request('GET',API+'/quality/free-examples');
            const outcome=await request('POST',API+'/quality/free-suite',{cases:examples.cases});
            feedback.textContent=t.freeQualityResult+': '+outcome.flagged+'/'+outcome.total+
              ' ('+outcome.critical+' critical, '+outcome.high+' high)';
          }catch(error){feedback.textContent=error.message||t.error;}
          finally{busy=false;}
        });
        content.appendChild(run);
      }

      const toolbar=el('div','native-quality-toolbar');
      toolbar.appendChild(el('span','native-quality-label',t.period));
      toolbar.appendChild(select([['7','7'],['30','30'],['90','90']].map(x=>[x[0],x[1]+' d']),
        String(days),value=>{days=Number(value);loadQuality();}));
      content.appendChild(toolbar);
      if(!report){content.appendChild(el('p','native-empty',t.loading));return;}
      const summary=report.summary||{};
      const metrics=el('div','native-quality-metrics');
      for(const [name,value] of [
        [t.replies,summary.total||0],
        [t.automated,summary.automated||0],
        [t.handoffs,summary.handoffs||0],
        [t.cited,summary.evidenced||0],
        [t.qualityOpen,summary.openReviews||0],
        [t.knowledge+' · '+t.approvedFacts,report.knowledge?.approved||0],
      ])qualityMetric(metrics,name,value);
      content.appendChild(metrics);
      if(feedbackSummary){
        const label=(fi,sv,en)=>language==='fi'?fi:language==='sv'?sv:en;
        const feedbackMetrics=el('div','native-quality-metrics');
        for(const [name,value] of [
          [label('Palautteita','Antal svar','Customer ratings'),feedbackSummary.total||0],
          [label('Hyödylliseksi arvioitu','Ansågs hjälpsamma','Marked helpful'),feedbackSummary.helpful||0],
          [label('Ei auttanut','Inte hjälpsamma','Marked unhelpful'),feedbackSummary.unhelpful||0],
          [label('Myönteinen palaute','Positiv feedback','Positive ratings'),
            feedbackSummary.positivePercent==null?'—':feedbackSummary.positivePercent+' %'],
        ])qualityMetric(feedbackMetrics,name,value);
        content.appendChild(feedbackMetrics);
        content.appendChild(el('p','native-disclaimer',label(
          'Vain asiakkaiden itse antamat arviot. Tulos ei mittaa automaattisesti todellista asian ratkaisua.',
          'Endast frivillig feedback. Mätningen bevisar inte att kundens ärende löstes.',
          'Opt-in customer ratings only; these are not proof of resolved cases.'
        )));
      }
      content.appendChild(el('p','native-disclaimer',t.disclaimerQuality));
      // Daily tests execute the production rule-based answer engine using
      // business-approved knowledge. They do not verify factual correctness.
      if(isQuality && scheduledQuality){
        const t3=(fi,sv,en)=>language==='fi'?fi:language==='sv'?sv:en;
        content.appendChild(el('h4','native-subtitle',t3(
          'Automaattiset bottitestit','Automatiska bottester','Automated bot tests')));
        const latest=scheduledQuality.runs?.[0];
        if(latest){
          const lines=el('div','native-quality-metrics');
          for(const [name,value] of [
            [t3('Viimeisin testipäivä','Senaste testdag','Last test day'),latest.day],
            [t3('Testin tila','Teststatus','Run status'),latest.status],
            [t3('Oikeita bottimoottorin ajoja','Verkliga körningar av botmotorn','Actual bot-engine executions'),latest.executed],
            [t3('Ihmisen tarkistusta vaativat','Kräver manuell granskning','Requires human review'),latest.reviews_required]
          ])qualityMetric(lines,name,value||0);
          content.appendChild(lines);
          for(const issue of latest.report?.results||[]){
            if(issue.status!=='review')continue;
            content.appendChild(recordCard(issue.topic+' · '+issue.language,
              issue.reason+' · '+t3('Tarkista vastaus manuaalisesti','Granska svaret manuellt','Review manually')));
          }
        }else content.appendChild(el('p','native-empty',t3(
          'Päivittäistä testiä ei ole vielä suoritettu.','Inget dagligt test har körts ännu.','No daily test has run yet.')));
        content.appendChild(el('p','native-disclaimer',t3(
          'Testit käyttävät hyväksyttyjä yritystietoja ja oikeaa vastausmoottoria ilman maksullista AI-varajärjestelmää. Lähdeviittaus ei yksin todista vastauksen oikeellisuutta.',
          'Testerna använder godkända företagsfakta och den riktiga svarsmotorn utan betald AI-reserv. En källhänvisning bevisar inte riktigheten.',
          'The real answer engine uses approved business facts without paid AI fallback. A citation is not proof that an answer is correct.')));
      }
      if(isQuality && capabilityStatus){
        const t3=(fi,sv,en)=>language==='fi'?fi:language==='sv'?sv:en;
        content.appendChild(el('h4','native-subtitle',t3(
          'Toimintojen todellinen tila','Funktionernas faktiska status','Actual capability status')));
        for(const check of capabilityStatus.checks||[]){
          content.appendChild(recordCard(check.key.replace(/_/g,' '),
            check.status+' · '+check.reason));
        }
        content.appendChild(el('p','native-disclaimer',t3(
          'Asetettu tai käytössä ei tarkoita, että kaikkia kirjautuneen selaimen toimintoja tai palveluntarjoajan OAuth-yhteyksiä olisi testattu.',
          'Konfigurerad är inte samma sak som ett verifierat webbläsarflöde eller OAuth.',
          'Configured does not mean that authenticated browser flows or provider OAuth connections have been tested.')));
      }
      if(!isQuality && conversions?.summary){
        const funnel=conversions.summary;
        const label=(fi,sv,en)=>language==='fi'?fi:language==='sv'?sv:en;
        content.appendChild(el('h4','native-subtitle',
          label('Todelliset yhteydenotot ja varausvahvistukset','Verkliga förfrågningar och bokningar','Recorded requests and bookings')));
        const funnelMetrics=el('div','native-quality-metrics');
        for(const [name,value] of [
          [label('Keskustelleet kävijät','Besökare med konversation','Visitors with conversations'),funnel.engagedVisitors],
          [label('Pyynnön lähettäneet','Besökare som skickade en förfrågan','Visitors submitting a request'),funnel.actionSubmittingVisitors],
          [label('Keskustelu → pyyntö','Konversation → förfrågan','Conversation → request'),
            funnel.actionRatePercent==null?'—':String(funnel.actionRatePercent)+' %'],
          [label('Myyntipyynnön lähettäneet','Besökare som skickat en säljinriktad förfrågan','Visitors submitting a sales request'),funnel.commercialSubmittingVisitors??'—'],
          [label('Keskustelu → myyntipyyntö','Konversation → säljförfrågan','Conversation → sales request'),funnel.commercialRatePercent==null?'—':String(funnel.commercialRatePercent)+' %'],
          [label('Lähetetyt pyynnöt','Skickade förfrågningar','Submitted requests'),funnel.submittedRequests],
          [label('Tilaustilanteen tarkistukset','Kontroller av orderstatus','Order status checks'),funnel.byAction?.order_status||0],
          [label('Vahvistetut varaukset','Bekräftade bokningar','Confirmed bookings'),funnel.confirmedBookings],
          [label('Vahvistetut / varauspyynnöt','Bekräftade / bokningsförfrågningar','Confirmed / booking requests'),
            funnel.bookingConfirmationRatePercent==null?'—':String(funnel.bookingConfirmationRatePercent)+' %'],
          [label('Voitetuksi merkityt CRM-asiakkuudet','CRM-kontakter markerade vunna','CRM contacts marked won'),funnel.crmWonContacts||0],
          [label('Maksetuiksi merkityt tarjoukset (ei vahvistettu)','Offerter markerade som betalda (ej verifierat)','Quotes marked paid (unverified)'),funnel.reportedPaidQuotes||0],
        ])qualityMetric(funnelMetrics,name,value);
        content.appendChild(funnelMetrics);
        if(funnel.byChannel?.length){
          content.appendChild(el('h4','native-subtitle',label(
            'Pyynnöt ja varaukset kanavittain','Förfrågningar och bokningar per kanal','Requests and bookings by channel')));
          for(const channel of funnel.byChannel){
            content.appendChild(recordCard(channel.channel,[
              label('Keskustelleet kävijät','Besökare med samtal','Engaged visitors')+': '+channel.engagedVisitors,
              label('Pyynnön lähettäneet','Förfrågande besökare','Requesting visitors')+': '+channel.actionSubmittingVisitors,
              label('Lähetetyt pyynnöt','Inskickade förfrågningar','Submitted requests')+': '+channel.submittedRequests,
              label('Myyntipyynnöt / kävijät','Säljförfrågningar / besökare','Sales requests / visitors')+': '+(channel.commercialRatePercent==null?'—':channel.commercialRatePercent+' %'),
              label('Tarjoukset','Offerter','Quotes')+': '+channel.quoteRequests,
              label('Varauspyynnöt','Bokningsförfrågningar','Booking requests')+': '+channel.bookingRequests,
              label('Vahvistetut varaukset','Bekräftade bokningar','Confirmed bookings')+': '+channel.confirmedBookings
            ].join(' · ')));
          }
        }
        content.appendChild(el('p','native-disclaimer',label(
          'Keskustelusta pyyntöön -prosentissa yhdistetään saman kanavan kävijätunnisteet; tunnisteettomat eivät kuulu prosenttiin. Kanavien pyyntölaskuri sisältää myös tunnisteettomat pyynnöt, eikä yksittäistä pyyntöä saa tulkita eri kävijäksi. Pyyntö tai CRM-voitto ei todista maksettua kauppaa.',
          'Andelen samtal till förfrågan bygger på matchande besökarreferenser i samma kanal. Kanalspecifika förfrågningar omfattar även poster utan referens och är inte unika besökare. Förfrågan eller CRM-vinst bevisar inte betalning.',
          'The conversation-to-request rate uses matched visitor references in the same channel. Channel request totals also include requests without visitor references and are not unique visitors. A request or CRM win is not verified payment.'
        )));
      }
      if(!isQuality && sales){
        const t3=(fi,sv,en)=>language==='fi'?fi:language==='sv'?sv:en;
        content.appendChild(el('h4','native-subtitle',t3(
          'Yrityksen vahvistamat kaupat','Försäljning bekräftad av företaget','Company-confirmed sales')));
        const info=sales.summary||{};
        const summary=el('div','native-quality-metrics');
        const euros=cents=>(Number(cents||0)/100).toLocaleString(
          language==='en'?'en-US':language==='sv'?'sv-SE':'fi-FI',
          {minimumFractionDigits:2,maximumFractionDigits:2})+' €';
        for(const [title,value] of [
          [t3('Kirjatut kaupat','Registrerade köp','Recorded sales'),info.ownerConfirmedSales||0],
          [t3('Kirjattu myynti','Registrerad försäljning','Recorded revenue'),euros(info.ownerConfirmedRevenueCents)],
          [t3('Keskusteluun yhdistetty myynti','Försäljning kopplad till samtal','Conversation-attributed revenue'),euros(info.attributedOwnerConfirmedRevenueCents)],
          [t3('Maksupalvelun vahvistama myynti','Betalningsverifierad försäljning','Provider-verified revenue'),euros(info.platformVerifiedRevenueCents)]
        ])qualityMetric(summary,title,value);
        content.appendChild(summary);
        content.appendChild(el('p','native-disclaimer',t3(
          'Vain yrityksen itse laskun tai kuitin perusteella vahvistama myynti. Respondo ei ole tarkistanut maksua pankista tai maksupalvelusta. Keskusteluyhteys edellyttää samaa kävijätunnistetta ja kanavaa.',
          'Endast försäljning som företaget bekräftat med faktura eller kvitto. Betalning är inte kontrollerad av Respondo.',
          'Sales are confirmed by the company using an invoice or receipt reference. Respondo has not independently checked the payment with a provider. Attribution requires a matching visitor reference and channel.')));
        if(sales.partialSample) content.appendChild(el('p','native-disclaimer',t3(
          'Raportti sisältää enintään 500 viimeisintä myyntikirjausta. Näytetty summa voi olla osittainen.',
          'Rapporten innehåller högst 500 senaste försäljningsposter. Summan kan vara partiell.',
          'The report covers at most 500 recent sale records. Totals may be partial.')));
        if(sales.eligibleRequests?.length){
          const form=el('form','native-form');
          const label=el('label','native-label',t3('Valitse asiakkaan pyyntö','Välj kundförfrågan','Select customer request'));
          const requestSelect=el('select','native-input');
          for(const item of sales.eligibleRequests){
            const option=el('option','',item.request_type+' · '+String(item.created_at).slice(0,10)+' · '+String(item.id).slice(0,8));
            option.value=item.id;requestSelect.append(option);
          }
          label.append(requestSelect);form.append(label);
          const valueLabel=el('label','native-label',t3('Todellinen myynti (€)','Verklig försäljning (€)','Actual sale (€)'));
          const amount=el('input','native-input');amount.type='number';amount.step='0.01';amount.min='0.01';amount.max='1000000000';amount.required=true;
          valueLabel.append(amount);form.append(valueLabel);
          const refLabel=el('label','native-label',t3('Laskun tai kuitin viite','Faktura- eller kvittoreferens','Invoice or receipt reference'));
          const reference=el('input','native-input');reference.maxLength=120;reference.required=true;reference.placeholder=t3('Vain viitenumero, ei henkilötietoja','Endast referensnummer','Reference only; no customer details');
          refLabel.append(reference);form.append(refLabel);
          const confirmLabel=el('label','native-label');
          const confirm=el('input');confirm.type='checkbox';confirm.required=true;
          confirmLabel.append(confirm,document.createTextNode(' '+t3(
            'Vahvistan kaupan yrityksen kirjanpidosta.',
            'Jag bekräftar försäljningen med företagets bokföring.',
            'I confirm this sale using my business records.')));
          form.append(confirmLabel);
          const submit=button(t3('Kirjaa vahvistettu kauppa','Registrera bekräftad försäljning','Record confirmed sale'),'submit');
          form.append(submit);
          form.addEventListener('submit',async(event)=>{
            event.preventDefault();
            if(busy||!confirm.checked)return;
            const value=Number(amount.value);
            if(!Number.isFinite(value)||value<=0||Math.round(value*100)>100000000000)return;
            busy=true;submit.disabled=true;feedback.textContent=t.saving;
            try{
              await request('POST',API+'/sales',{
                actionRequestId:requestSelect.value,
                amountCents:Math.round(value*100),
                currency:'EUR',reference:reference.value,confirm:true
              });
              await loadQuality();feedback.textContent=t.saved;
            }catch(error){feedback.textContent=error.message||t.error;}
            finally{busy=false;submit.disabled=false;}
          });
          content.append(form);
        }
        for(const item of (sales.recentSales||[]).slice(0,15)){
          const card=recordCard(euros(item.amountCents),
            item.status+' · '+t3('Keskusteluun yhdistetty','Kopplad till samtal','Conversation attributed')+': '+(item.attributed?'yes':'no'));
          if(item.status==='owner_confirmed'){
            const retract=button(t3('Peru kirjaus','Återkalla registrering','Retract record'),'button');
            retract.addEventListener('click',async()=>{
              if(busy)return;
              const reason=window.prompt(t3('Perumisen syy (vähintään 8 merkkiä)','Orsak till återkallelse (minst 8 tecken)','Retraction reason (at least 8 characters)'));
              if(!reason||reason.trim().length<8)return;
              busy=true;retract.disabled=true;
              try{
                await request('POST',API+'/sales/'+encodeURIComponent(item.id)+'/retract',{reason});
                await loadQuality();
              }catch(error){feedback.textContent=error.message||t.error;}
              finally{busy=false;retract.disabled=false;}
            });card.append(retract);
          }
          content.append(card);
        }
      }
      if(!isQuality){
        const channels=el('div','native-list');
        channels.appendChild(el('h4','native-subtitle',t.channels));
        for(const ch of summary.byChannel||[]){
          channels.appendChild(recordCard(ch.channel,
            t.replies+': '+ch.total+' · '+t.automated+': '+ch.automated+
            ' · '+t.handoffs+': '+ch.handoffs));
        }
        channels.appendChild(el('h4','native-subtitle',t.daily));
        for(const day of report.daily||[]){
          channels.appendChild(recordCard(String(day.day).slice(0,10),
            t.replies+': '+day.total+' · '+t.handoffs+': '+day.handoffs));
        }
        for(const [name,value] of [
          [t.contacts,summary.leads||0],
          [t.tickets,summary.tickets||0],
          [t.rules,summary.actions||0]
        ])channels.appendChild(recordCard(name,String(value)));
        content.appendChild(channels);
        return;
      }
      const reasons=[
        ['incorrect_fact',t.reasonIncorrect],['outdated_fact',t.reasonOutdated],
        ['wrong_language',t.reasonLanguage],['misunderstood_question',t.reasonIntent],
        ['unnecessary_handoff',t.reasonHandoff],['other',t.reasonOther]
      ];
      const changeRows=(websiteChanges?.reviews||[]).filter(x=>x.status==='pending');
      if(changeRows.length){
        const reviewPanel=el('section','native-list');
        reviewPanel.appendChild(el('h4','native-subtitle',
          language==='fi'?'Verkkosivuilta havaitut muutokset'
          :language==='sv'?'Upptäckta ändringar på webbplatsen'
          :'Detected website changes'));
        reviewPanel.appendChild(el('p','native-disclaimer',
          language==='fi'?'Mitään uutta tai muuttunutta tietoa ei julkaista ilman hyväksyntää.'
          :language==='sv'?'Ingen ny eller ändrad information publiceras utan ditt godkännande.'
          :'New or changed facts are not published without your approval.'));
        for(const item of changeRows.slice(0,30)){
          const card=recordCard(item.title||'Website information',
            (item.source_url||'').slice(0,180));
          if(item.current_answer)card.appendChild(recordCard(
            language==='fi'?'Nykyinen vastaus':language==='sv'?'Nuvarande svar':'Current answer',
            String(item.current_answer).slice(0,400)));
          card.appendChild(recordCard(
            language==='fi'?'Ehdotettu muutos':language==='sv'?'Föreslagen ändring':'Proposed change',
            String(item.answer||'').slice(0,700)));
          const approve=button(language==='fi'?'Hyväksy tieto':language==='sv'?'Godkänn':'Approve','button');
          approve.addEventListener('click',()=>decideWebsiteChange(item.id,'approve'));
          const decline=button(language==='fi'?'Hylkää':language==='sv'?'Avvisa':'Dismiss','button');
          decline.addEventListener('click',()=>decideWebsiteChange(item.id,'dismiss'));
          card.append(approve,decline);reviewPanel.appendChild(card);
        }
        content.appendChild(reviewPanel);
      }
      const repeated=report.repeatQuestionReview?.questions||[];
      if(repeated.length){
        const section=el('section','native-list');
        section.appendChild(el('h4','native-subtitle',language==='fi'?'Sama kysymys kysyttiin uudelleen'
          :language==='sv'?'Samma fråga ställdes igen':'Customers repeated a question'));
        for(const item of repeated){
          const card=recordCard(item.question,
            (language==='fi'?'Uudelleen ':language==='sv'?'Igen efter ':'Repeated after ')+
              Number(item.askedAgainAfterMinutes||0)+' min · '+(item.channel||'website'));
          addEvidenceInspector(card,item.conversationId);
          section.appendChild(card);
        }
        section.appendChild(el('p','native-disclaimer',
          language==='fi'?'Havainto perustuu enintään 300 viimeisimpään keskusteluun. Toisto ei yksin todista vastausta vääräksi.'
          :language==='sv'?'Urvalet omfattar högst 300 senaste samtal. En upprepning bevisar inte ett felaktigt svar.'
          :'Sample of up to 300 recent conversations. A repeat does not prove the answer was wrong.'));
        content.appendChild(section);
      }
      const prioritized=Array.isArray(report.recurringGaps)?report.recurringGaps:[];
      if(prioritized.length){
        const priorityList=el('section','native-list');
        priorityList.appendChild(el('h4','native-subtitle',
          language==='fi'?'Useimmin toistuvat korjaustarpeet'
          :language==='sv'?'Återkommande frågor att granska'
          :'Recurring questions to review'));
        for(const item of prioritized){
          const label=(item.intent||'')+' · '+(item.channel||'website');
          const reason=(language==='fi'
            ?'Kysymyksiä: '+Number(item.count||0)+' · Vastaukset tarkistettava yrityksen hyväksytyistä lähteistä.'
            :language==='sv'
              ?'Frågor: '+Number(item.count||0)+' · Kontrollera svaren mot godkända företagskällor.'
              :'Questions: '+Number(item.count||0)+' · Verify answers against approved company sources.');
          priorityList.appendChild(recordCard(label,reason));
        }
        priorityList.appendChild(el('p','native-disclaimer',
          language==='fi'?'Ehdotukset muodostetaan keskusteluista. Vastauksia ei julkaista automaattisesti.'
          :language==='sv'?'Förslagen bygger på konversationer. Inga svar publiceras automatiskt.'
          :'Suggestions come from conversations. No answers are published automatically.'));
        content.appendChild(priorityList);
      }
      const reviews=el('div','native-list');
      reviews.appendChild(el('h4','native-subtitle',t.recentReviews));
      for(const review of report.reviews||[]){
        const card=recordCard(review.question,review.reason+' · '+localStatus(review.status,t));
        addEvidenceInspector(card,review.conversationId);
        if(review.note)card.appendChild(el('p','native-record-meta',review.note));
        if(review.status==='open'){
          const note=el('textarea','native-review-note');note.maxLength=1200;
          note.placeholder=t.resolution;note.rows=2;note.setAttribute('aria-label',t.resolution);
          card.appendChild(note);
          const resolved=button(t.resolve,'button');
          resolved.addEventListener('click',()=>idGuard(review.id)&&perform('PATCH',
            API+'/quality/reviews/'+review.id,{status:'resolved',resolutionNote:note.value}));
          const dismiss=button(t.dismiss,'button');
          dismiss.addEventListener('click',()=>idGuard(review.id)&&perform('PATCH',
            API+'/quality/reviews/'+review.id,{status:'dismissed'}));
          card.append(resolved,dismiss);
        }
        reviews.appendChild(card);
      }
      if(!report.reviews?.length)reviews.appendChild(el('p','native-empty',t.empty));
      reviews.appendChild(el('h4','native-subtitle',t.flags));
      const already=new Set((report.reviews||[]).filter(x=>x.status==='open').map(x=>x.conversationId));
      for(const gap of (report.gaps||[]).filter(x=>!already.has(x.conversationId))){
        const card=recordCard(gap.question,gap.channel+' · '+(gap.intent||''));
        addEvidenceInspector(card,gap.conversationId);
        const dropdown=select(reasons,'incorrect_fact',()=>{});
        dropdown.setAttribute('aria-label',t.reviewReason);
        const note=el('textarea','native-review-note');note.maxLength=1200;note.rows=2;
        note.placeholder=t.note;note.setAttribute('aria-label',t.note);
        const flag=button(t.flag,'button');
        flag.addEventListener('click',()=>idGuard(gap.conversationId)&&perform('POST',
          API+'/quality/reviews',{conversationId:gap.conversationId,reason:dropdown.value,note:note.value}));
        card.append(dropdown,note,flag);reviews.appendChild(card);
      }
      content.appendChild(reviews);
      content.appendChild(renderRepairSuggestions());
    }

    function render(){
      if(!data)return;
      for(const tab of tabs.children){
        tab.setAttribute('aria-selected',String(tab.dataset.tab===active));
      }
      if(active==='tasks'){renderTasks();return;}
      if(active==='flows'){renderFlows();return;}
      if(active==='orders'){renderOrders();return;}
      if(active==='calendar'){renderSchedule();return;}
      if(active==='inbox'){renderInbox();return;}
      if(active==='quality'||active==='insights'){renderQualityCenter();return;}
      if(active==='helpdesk'){renderHelpdesk();return;}
      if(active==='zendesk'){renderZendesk();return;}
      content.replaceChildren(el('p','native-intro',
        t[active==='contacts'?'contactIntro':active==='tickets'?'ticketIntro':
          active==='quotes'?'quoteIntro':active==='docs'?'docsIntro':'notice']));
      if(active!=='rules')content.appendChild(formFor(active));
      if(active==='docs'){
        const cloud=el('div','native-cloud-docs');
        // Cloud controls are not displayed before server configuration and
        // per-company authorization have been checked.
        const cloudButton=(button)=>{button.hidden=true;button.style.display='none';return button;};
        const cloudShow=(element,visible)=>{element.hidden=!visible;element.style.display=visible?'':'none';};
        const google=cloudButton(button(t.cloudGoogle,'button'));
        google.addEventListener('click',()=>{
          window.location.assign('/api/app/native/cloud/google_drive/start');
        });
        const site=el('input','native-cloud-site');
        cloudButton(site);
        site.type='text';site.placeholder=t.cloudSite;site.maxLength=180;
        site.setAttribute('aria-label',t.cloudSite);
        const microsoft=cloudButton(button(t.cloudMicrosoft,'button'));
        microsoft.addEventListener('click',()=>{
          if(!/^[A-Za-z0-9.,_-]{3,180}$/.test(site.value)||site.value.includes('..')){
            feedback.textContent=t.cloudSite;return;
          }
          window.location.assign('/api/app/native/cloud/sharepoint/start?siteId='+
            encodeURIComponent(site.value));
        });
        cloud.append(google,site,microsoft);
        const fileListButtons=new Map();
        for(const [provider,label] of [
          ['google_drive',t.cloudListGoogle],['sharepoint',t.cloudListSharePoint]]){
          const list=cloudButton(button(label,'button'));
          fileListButtons.set(provider,list);
          const loadPage=async(cursor=null)=>{
            if(busy)return;busy=true;feedback.textContent=t.loading;
            try{
              const suffix=cursor?'?cursor='+encodeURIComponent(cursor):'';
              const files=await request('GET',API+'/cloud/'+provider+'/files'+suffix);
              cloud.querySelectorAll('.native-cloud-file-list').forEach(x=>x.remove());
              const group=el('div','native-cloud-file-list');
              for(const file of files.files||[]){
                const item=recordCard(file.name,file.mimeType);
                const publish=button(t.cloudPublish,'button');
                publish.addEventListener('click',async()=>{
                  if(busy||!window.confirm(t.cloudApprove))return;
                  busy=true;feedback.textContent=t.saving;
                  try{
                    await request('POST',API+'/cloud/'+provider+'/import',{
                      fileId:file.id,cursor,approved:true
                    });
                    await load();
                    feedback.textContent=t.cloudImported;
                  }catch(error){feedback.textContent=error.message||t.error}
                  finally{busy=false}
                });
                item.appendChild(publish);group.appendChild(item);
              }
              if(files.nextCursor){
                const next=button(t.cloudNextPage,'button');
                next.addEventListener('click',()=>loadPage(files.nextCursor));
                group.appendChild(next);
              }
              cloud.appendChild(group);feedback.textContent='';
            }catch(error){feedback.textContent=error.message||t.error}
            finally{busy=false}
          };
          list.addEventListener('click',()=>loadPage(null));
          cloud.appendChild(list);
        }
        content.appendChild(cloud);
        const getReadiness=async(url)=>{
          const response=await fetch(url,{credentials:'same-origin',cache:'no-store',headers:{accept:'application/json'}});
          if(!response.ok)throw Error('connection status unavailable');
          return response.json();
        };
        void Promise.all([
          getReadiness('/api/app/integrations/readiness'),
          getReadiness('/api/app/native/cloud/status')
        ]).then(([readiness,account])=>{
          if(!cloud.isConnected)return;
          const allowed=readiness?.prerequisites||{};
          const saved=Array.isArray(account?.data?.connections)?account.data.connections:[];
          const connected=(provider)=>saved.some(x=>x.provider===provider&&x.connected===true);
          cloudShow(google,allowed.google_drive===true);
          cloudShow(site,allowed.sharepoint===true);
          cloudShow(microsoft,allowed.sharepoint===true);
          for(const [provider,element] of fileListButtons){
            cloudShow(element,allowed[provider]===true&&connected(provider));
          }
        }).catch(()=>{});
      }
      if(active==='contacts'){
        const preview=button(t.crmImportPreview,'button');
        preview.addEventListener('click',async()=>{
          if(busy)return;busy=true;feedback.textContent=t.loading;
          try{
            const remote=await request('GET',API+'/crm/import-preview');
            const box=el('div','native-crm-import-preview');
            const choices=[];
            for(const contact of remote.contacts||[]){
              const label=el('label','native-checkbox');
              const check=el('input');check.type='checkbox';check.checked=true;
              label.append(check,document.createTextNode(
                [contact.name,contact.email,contact.phone].filter(Boolean).join(' · ')));
              choices.push({id:contact.externalId,check});
              box.appendChild(label);
            }
            const approve=button(t.crmImportApprove,'button');
            approve.disabled=choices.length===0;
            approve.addEventListener('click',async()=>{
              const ids=choices.filter(x=>x.check.checked).map(x=>x.id);
              if(!ids.length||!window.confirm(t.crmImportConsent)||busy)return;
              busy=true;feedback.textContent=t.saving;
              try{
                const outcome=await request('POST',API+'/crm/import',{
                  provider:remote.provider,externalIds:ids,approved:true
                });
                feedback.textContent=t.crmImportResult+': '+outcome.imported;
                await load();
              }catch(error){feedback.textContent=error.message||t.error}
              finally{busy=false;}
            });
            box.appendChild(approve);
            const old=content.querySelector('.native-crm-import-preview');
            if(old)old.remove();
            content.insertBefore(box,preview.nextSibling);
            feedback.textContent='';
          }catch(error){feedback.textContent=error.message||t.error}
          finally{busy=false;}
        });
        content.appendChild(preview);
      }
      const list=el('div','native-list');
      const rows=active==='docs'?data.documents:data[active]||[];
      if(active==='rules'){
        for(const rule of data.rules||[]){
          const label=el('label','native-rule');
          const check=el('input');check.type='checkbox';check.checked=Boolean(rule.enabled);
          const description=rule.trigger_key==='lead_captured'?t.triggerLead:t.triggerAction;
          label.append(check,document.createTextNode(description));
          check.addEventListener('change',()=>perform('PUT',API+'/rules',{
            trigger:rule.trigger_key,action:rule.action_key,enabled:check.checked
          }));
          list.appendChild(label);
        }
        list.appendChild(el('h4','native-subtitle',t.recent));
        const count=el('p','native-recent',String((data.recentRuns||[]).length));
        list.appendChild(count);
      }else{
        for(const item of rows){
          const row=recordCard(
            active==='contacts'?item.name:active==='tickets'?item.title:
              active==='quotes'?item.service:item.title,
            active==='contacts'?([item.email,item.phone].filter(Boolean).join(' · ')):
            active==='tickets'?item.details:
            active==='quotes'?(Number(item.total_cents||0)/100).toLocaleString('fi-FI',{style:'currency',currency:'EUR'}):
            t.published
          );
          if(active==='contacts'){
            row.appendChild(select(['new','contacted','qualified','won','lost'].map(x=>[x,t[x]]),
              item.stage,v=>idGuard(item.id)&&perform('PATCH',API+'/contacts/'+item.id,{stage:v})));
          }else if(active==='tickets'){
            row.appendChild(select(['open','in_progress','waiting','done'].map(x=>[x,t[x]]),
              item.status,v=>idGuard(item.id)&&perform('PATCH',API+'/tickets/'+item.id,{status:v})));
          }else if(active==='quotes'){
            row.appendChild(el('span','native-record-state',localStatus(item.status,t)));
            if(item.status==='draft'){
              const approve=button(t.approve,'button');
              approve.addEventListener('click',()=>{
                if(idGuard(item.id))perform('PATCH',API+'/quotes/'+item.id,{status:'approved'});
              });
              row.appendChild(approve);
            }
          }else if(active==='docs'){
            const remove=button(t.remove,'button');
            remove.addEventListener('click',()=>{
              if(idGuard(item.id)&&window.confirm(t.confirmDelete))
                perform('DELETE',API+'/documents/'+item.id);
            });
            row.appendChild(remove);
          }
          list.appendChild(row);
        }
        if(!rows.length)list.appendChild(el('p','native-empty',t.empty));
      }
      content.appendChild(list);
    }
    selectRequestedTool();
    load();
    loadZendesk();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
