// Public SEO landing pages. Marketing copy only; no tenant data or chatbot logic.
export const VERTICAL_LANDING_PATHS = ["/kampaamo-chatbot","/siivousyritys-chatbot","/muuttopalvelu-chatbot","/remontti-chatbot","/sahkoliike-chatbot","/hotelli-chatbot","/rakennusliike-chatbot","/kiinteistonvalittaja-chatbot","/autoliike-chatbot","/kauneushoitola-chatbot","/matkailuyritys-chatbot","/ravintola-chatbot","/kuntosali-chatbot","/tilitoimisto-chatbot","/lakitoimisto-chatbot","/terveyspalvelut-chatbot","/palveluyritys-chatbot"];
const pages = {
  "/kampaamo-chatbot": {
    "fi": {
      "title": "Chatbot kampaamolle – ajanvaraus ja hinnat | Respondo AI",
      "description": "Kampaamon AI-chatbot vastaa palvelu-, hinta- ja ajanvarauskysymyksiin kampaamon omilla tiedoilla ja kerää yhteydenottopyynnöt myös aukioloaikojen ulkopuolella.",
      "tag": "KAMPAAMOT JA PARTURIT",
      "h1": "Chatbot kampaamolle ja parturille",
      "lead": "Asiakkaasi haluaa tietää, mitä leikkaus maksaa, kuuluuko värjäykseen sävytys ja mistä varataan aika. Respondo AI voi auttaa vastaamaan yrityksesi omilla vahvistetuilla tiedoilla.",
      "introTitle": "Vastaukset yleisiin kampaamokysymyksiin ilman jatkuvaa puhelinrumbaa",
      "intro": "Kampaamossa työskennellään usein asiakkaan hiusten parissa silloin, kun seuraava asiakas soittaa. Verkkosivun chatbot voi kertoa julkaistut hinnastot, palvelujen sisällöt, aukioloajat ja varauskäytännöt silloinkin, kun työntekijä ei ehdi vastata. Botti ei arvioi hiusten käsittelyyn tarvittavaa aikaa tai yksilöllistä hintaa ilman liikkeen vahvistamia sääntöjä. Epävarmoissa tapauksissa se ohjaa pyytämään henkilökohtaisen arvion.",
      "features": [
        [
          "Palvelut ja hinnasto",
          "Asiakas voi kysyä esimerkiksi naisten tai miesten hiustenleikkauksesta, lasten leikkauksesta, värjäyksestä tai kampauksista. Botti vastaa vain palveluista ja hinnoista, jotka liike on itse määrittänyt."
        ],
        [
          "Ajanvaraus ilman keksittyjä vapaita aikoja",
          "Respondo voi ohjata liikkeen omaan ajanvarauslinkkiin ja auttaa varauskäytäntöjen kanssa. Vapaita aikoja ei pidä luvata, ellei järjestelmässä ole ajantasaista, erikseen määritettyä saatavuustietoa."
        ],
        [
          "Tuotekysymykset ja käytännöt",
          "Yritys voi lisätä tietoa myytävistä hiustuotteista, peruutusehdoista, osoitteesta, pysäköinnistä ja maksutavoista. Näin asiakkaan ei tarvitse etsiä eri vastauksia usealta sivulta."
        ],
        [
          "Yhteydenotto ammattilaiselle",
          "Esimerkiksi vaativan värinkorjauksen hinta tai mahdolliset käsittelyrajoitukset voivat edellyttää ammattilaisen arviota. Botti voi kerätä yhteydenottopyynnön arvailun sijasta."
        ]
      ],
      "faq": [
        [
          "Voiko chatbot varata asiakkaalle ajan?",
          "Se voi ohjata kampaamon omaan ajanvaraukseen tai tukea varauspyyntöä, kun liike on määrittänyt toimintatavan. Vapaan ajan vahvistaminen edellyttää ajantasaista saatavuustietoa."
        ],
        [
          "Mistä botti tietää kampaamon hinnat?",
          "Liike lisää hinnaston ja mahdolliset hinnoitteluehdot itse tai tarkistaa verkkosivuilta tuodut tiedot. Yksilöllistä hinta-arviota ei pidä keksiä."
        ],
        [
          "Toimiiko botti myös ruotsiksi ja englanniksi?",
          "Respondo tukee suomea, ruotsia ja englantia. Kampaamon oma palvelusanasto ja hinnat kannattaa testata jokaisella asiakkaiden käyttämällä kielellä."
        ],
        [
          "Sopiiko ratkaisu yhden henkilön kampaamolle?",
          "Mahdollisesti, jos verkkosivulla tulee toistuvia kysymyksiä ja työ keskeytyy niiden vuoksi. Jos kysymyksiä tulee vähän, yksinkertainen yhteydenottotapa saattaa riittää."
        ]
      ],
      "closing": "Tee asiakkaalle helpoksi löytää oikea palvelu, hinnasto ja ajanvaraus. Kokeile botin toimintaa ja varmista, että vastaukset vastaavat oman liikkeesi todellisia käytäntöjä."
    },
    "sv": {
      "title": "Chatbot för frisörsalong – bokning och priser | Respondo AI",
      "description": "En AI-chatbot för frisörer som svarar på frågor om tjänster, prislista och bokning utifrån salongens godkända information och kan samla kontaktförfrågningar.",
      "tag": "FRISÖRER OCH BARBERARE",
      "h1": "Chatbot för frisörsalong och barberare",
      "lead": "Kunder vill veta vad en klippning kostar, vilka färgbehandlingar ni erbjuder och hur man bokar. Respondo AI kan ge svar med salongens egen bekräftade information.",
      "introTitle": "Färre avbrott under kundbesöken",
      "intro": "När frisören behandlar en kund kan det vara svårt att svara i telefon. En chatbot på webbplatsen kan hjälpa besökare med salongens publicerade tjänster, priser, öppettider och bokningsrutiner. Den bör däremot inte uppskatta priset på en komplicerad färgbehandling eller lova en viss behandlingstid utan bekräftade regler. När en fråga kräver professionell bedömning kan kunden lämna en förfrågan till personalen.",
      "features": [
        [
          "Tjänster och prislista",
          "Kunden kan fråga om dam-, herr- och barnklippning, färgning, styling eller andra behandlingar. Svaren ska baseras på salongens faktiska tjänsteutbud och godkända priser."
        ],
        [
          "Bokning med korrekt tillgänglighet",
          "Botten kan länka till den egna bokningssidan och förklara hur man bokar eller avbokar. Lediga tider får bara anges om ett aktuellt tillgänglighetsunderlag finns."
        ],
        [
          "Produkter och salongsinformation",
          "Lägg till verifierade uppgifter om hårprodukter, adress, öppettider, avbokningsvillkor och betalningssätt. Då kan besökaren hitta svar utan att leta på flera undersidor."
        ],
        [
          "Kontakt med en frisör",
          "Avancerad färgkorrigering, individuella rekommendationer och specialpris kan kräva en yrkespersons bedömning. Botten kan samla en kontaktförfrågan i stället för att gissa."
        ]
      ],
      "faq": [
        [
          "Kan chatboten boka en tid?",
          "Den kan hänvisa till salongens bokningssystem eller stödja en bokningsförfrågan enligt inställningarna. En tid får bara bekräftas med aktuell tillgänglighetsinformation."
        ],
        [
          "Hur känner botten till salongens priser?",
          "Företaget lägger in eller kontrollerar sina egna prislistor och regler. Botten ska inte gissa priset på en individuell behandling."
        ],
        [
          "Kan den svara på finska och engelska?",
          "Respondo stöder finska, svenska och engelska. Testa salongens egna behandlingsnamn på de språk kunderna använder."
        ],
        [
          "Passar den en liten salong?",
          "Ja, om återkommande webbfrågor tar mycket arbetstid. Om frågorna är få kan ett tydligt kontaktformulär vara tillräckligt."
        ]
      ],
      "closing": "Gör det enkelt att hitta rätt tjänst, prisuppgift och bokningssida utan att utlova obekräftade tider. Testa hur Respondo hanterar verkliga frågor från era kunder."
    },
    "en": {
      "title": "AI Chatbot for Hair Salons – Booking & Prices | Respondo AI",
      "description": "An AI chatbot for hair salons and barbershops that answers booking, service and price-list questions with salon-approved information and captures customer enquiries.",
      "tag": "HAIR SALONS & BARBERS",
      "h1": "AI chatbot for hair salons and barbershops",
      "lead": "Your visitors want to know the price of a haircut, what a colour treatment includes and how to book. Respondo AI can answer using the information your salon has approved.",
      "introTitle": "Answer common salon questions without interrupting appointments",
      "intro": "Hairdressers are often working with one customer when the next calls to ask about a service. A website chatbot can answer questions about your published haircut prices, colouring services, opening hours, cancellation policy and booking process while your team is busy. It should not improvise an individual colour-correction quote or guarantee appointment availability without verified live information. More complex questions can be routed to your staff for review.",
      "features": [
        [
          "Hair services and price lists",
          "Visitors can ask about women's or men's haircuts, children's appointments, colouring and styling. The bot should use only the services and prices actually confirmed by your business."
        ],
        [
          "Booking without invented appointments",
          "Respondo can guide visitors to your salon's existing booking link or help with booking enquiries. Available slots should only be quoted when up-to-date availability has been provided."
        ],
        [
          "Products, policies and practical details",
          "Add verified hair-care products, cancellation terms, address, opening hours and payment information. Customers can find these practical answers in one conversation."
        ],
        [
          "Human follow-up for specialist work",
          "Complex colour correction, uncertain treatment suitability and bespoke pricing may require a qualified stylist. The bot can capture an enquiry rather than make an unsupported promise."
        ]
      ],
      "faq": [
        [
          "Can the chatbot book salon appointments?",
          "It can direct customers to your existing booking system or support appointment requests, depending on how your business configures it. Confirming free slots requires current availability data."
        ],
        [
          "Where does the chatbot get haircut prices?",
          "Your salon supplies or reviews its own price list and pricing rules. The bot should not invent a quote for a treatment that requires an individual assessment."
        ],
        [
          "Can it answer customers in Finnish or Swedish?",
          "Respondo supports Finnish, Swedish and English. Test your actual service names and policies in the languages your customers use."
        ],
        [
          "Is a chatbot worthwhile for a single-chair salon?",
          "It can be useful when repeated website questions interrupt appointments. A simpler contact form may be more appropriate when the question volume is very low."
        ]
      ],
      "closing": "Help customers find the right service, trusted price information and booking route. Test the bot against your salon's real questions before publishing it."
    }
  },
  "/siivousyritys-chatbot": {
    "fi": {
      "title": "Chatbot siivousyritykselle – tarjoukset ja palvelut | Respondo AI",
      "description": "Siivousyrityksen AI-chatbot auttaa kotisiivouksen, toimistosiivouksen, muuttosiivouksen, palvelualueiden ja tarjouspyyntöjen kysymyksissä yrityksen omilla tiedoilla.",
      "tag": "SIIVOUS- JA PUHTAUSPALVELUT",
      "h1": "Chatbot siivousyritykselle",
      "lead": "Kotisiivouksen hinta, muuttosiivouksen sisältö, toimistosiivouksen aikataulu ja palvelualue ovat kysymyksiä, joihin asiakas haluaa vastauksen ennen tarjouspyyntöä.",
      "introTitle": "Muuta toistuvat palvelukysymykset selkeiksi tarjouspyynnöiksi",
      "intro": "Siivouspalveluiden ostajat vertailevat usein palvelun sisältöä, työn laajuutta, hintoja, mahdollisia lisätöitä ja saatavuutta. Respondo AI voi auttaa kertomaan, mitä yritys todella tarjoaa: kotisiivousta, toimitilasiivousta, muuttosiivousta tai muuta yrityksen ilmoittamaa palvelua. Jos hinta riippuu esimerkiksi neliömäärästä, tilan kunnosta, matkasta tai palvelukerroista, botti ei saa keksiä lopullista hintaa. Sen sijaan se voi neuvoa, mitä tietoja tarjouspyyntöön tarvitaan.",
      "features": [
        [
          "Palvelut erotellaan oikein",
          "Kotisiivous, viikkosiivous, muuttosiivous, ikkunoiden pesu ja toimistosiivous voivat olla eri palveluja. Botti kertoo vain yrityksen vahvistamasta tarjonnasta ja sisällöstä."
        ],
        [
          "Tarjouspyynnön valmistelu",
          "Botti voi auttaa keräämään yhteystiedot ja ohjata kertomaan esimerkiksi kohteen koon, sijainnin, toivotun ajan ja siivoustarpeen. Se ei lupaa tarjouksen lopullista hintaa ilman vahvistettua hinnoittelua."
        ],
        [
          "Palvelualueet ja käytännöt",
          "Asiakas voi tarkistaa yrityksen ilmoittamat paikkakunnat, aukioloajat, peruutuskäytännöt ja mahdollisen avainten luovutuksen ohjeistuksen. Yrityksen tulee pitää nämä tiedot ajan tasalla."
        ],
        [
          "Ammattihenkilön arvio tarvittaessa",
          "Esimerkiksi vahinkosiivous, erikoispintojen käsittely tai turvallisuuteen liittyvä kysymys voi vaatia ammattilaisen arvion. Chatbot ohjaa eteenpäin, eikä anna perusteettomia kemikaali- tai turvallisuusohjeita."
        ]
      ],
      "faq": [
        [
          "Voiko chatbot laskea kotisiivouksen hinnan?",
          "Se voi antaa yrityksen vahvistaman tuntihinnan tai hinnoittelusäännön ja kerätä tarvittavat lisätiedot. Tarkkaa loppuhintaa ei pidä keksiä."
        ],
        [
          "Osaako se kertoa, kuuluuko ikkunoiden pesu muuttosiivoukseen?",
          "Vain, jos siivousyritys on vahvistanut asian palvelukuvauksessa tai tietopohjassa. Palvelujen sisältö voi vaihdella yrityksittäin."
        ],
        [
          "Voiko botti ottaa vastaan tarjouspyynnön?",
          "Botti voi tukea yhteydenottopyyntöjen keräämistä ja ohjata yrityksen määrittämään tarjouskanavaan. Työn toteutus ja tarjous vahvistetaan yrityksessä."
        ],
        [
          "Sopiiko botti myös toimitilasiivoukseen?",
          "Kyllä, jos yrityksen omaan tietopohjaan on lisätty toimistojen, liiketilojen ja muiden kohteiden oikeat palvelukuvaukset."
        ]
      ],
      "closing": "Anna asiakkaalle selkeä kuva palveluistasi ennen yhteydenottoa ja ohjaa tapauskohtaiset hinnat tarjouspyyntöön. Tarkista tiedot oman siivousyrityksesi käytäntöjä vasten."
    },
    "sv": {
      "title": "AI-chatbot för städföretag – offerter och tjänster | Respondo AI",
      "description": "En chatbot för städföretag som hjälper kunder med hemstädning, flyttstädning, kontorsstädning, serviceområden och offertförfrågningar utifrån bekräftad information.",
      "tag": "STÄDNING OCH LOKALVÅRD",
      "h1": "AI-chatbot för städföretag",
      "lead": "Kunder frågar om priset på hemstädning, vad flyttstädning omfattar, tider för kontorsstädning och vilka orter ni betjänar. Svaren påverkar valet av leverantör.",
      "introTitle": "Förvandla återkommande frågor till tydliga offertförfrågningar",
      "intro": "Kunder som köper städtjänster jämför arbetsinnehåll, lokalens storlek, priser, eventuella tillägg och tillgänglighet. Respondo AI kan hjälpa till att förklara företagets verkliga tjänster, exempelvis hemstädning, kontorsstädning eller flyttstädning. Om priset påverkas av kvadratmeter, skick, resväg eller hur ofta arbetet utförs ska botten inte hitta på ett slutpris. Den kan i stället förklara vilka uppgifter som behövs för att företaget ska kunna lämna offert.",
      "features": [
        [
          "Rätt innehåll för varje städtjänst",
          "Veckostädning, flyttstädning, fönsterputsning och kontorsstädning kan ha olika villkor. Botten utgår endast från tjänster och omfattning som företaget har bekräftat."
        ],
        [
          "Underlag för en offert",
          "Botten kan samla kontaktuppgifter och vägleda kunden att beskriva yta, plats, önskat datum och städbehov. Ett fast pris bör bara nämnas om det stöds av företagets egna regler."
        ],
        [
          "Områden och praktiska villkor",
          "Besökare kan fråga om orter, öppettider, avbokningsvillkor och rutiner för nyckelöverlämning när företaget har publicerat sådan information."
        ],
        [
          "Professionell bedömning när det behövs",
          "Sanering efter skada, specialytor eller kemikaliefrågor kan kräva en utbildad medarbetare. Botten bör eskalera i stället för att ge ogrundade säkerhetsråd."
        ]
      ],
      "faq": [
        [
          "Kan chatboten räkna ut priset för hemstädning?",
          "Den kan återge en verifierad timtaxa eller prisregel och fråga efter relevanta detaljer. Den ska inte hitta på ett individuellt slutpris."
        ],
        [
          "Kan den bekräfta om fönsterputs ingår i flyttstädning?",
          "Bara om städföretaget har bekräftat detta i sina tjänsteuppgifter. Paketinnehåll varierar mellan leverantörer."
        ],
        [
          "Kan botten samla offertförfrågningar?",
          "Den kan hjälpa kunden att lämna kontaktuppgifter och gå vidare enligt företagets offertprocess. Företaget bekräftar sedan pris och utförande."
        ],
        [
          "Fungerar det även för kontorsstädning?",
          "Ja, om företaget har lagt in korrekt information om kontor, affärslokaler och andra objekt i sin kunskapsbas."
        ]
      ],
      "closing": "Hjälp besökare att förstå tjänster och villkor innan de ber om offert. Kontrollera att chatbotens svar motsvarar ditt städföretags verkliga erbjudande."
    },
    "en": {
      "title": "AI Chatbot for Cleaning Companies – Quotes & FAQs | Respondo AI",
      "description": "An AI chatbot for cleaning businesses that answers housekeeping, office cleaning, end-of-tenancy cleaning, service-area and quote questions using approved company information.",
      "tag": "CLEANING BUSINESSES",
      "h1": "AI chatbot for cleaning companies",
      "lead": "What does a move-out clean include? How much is regular housekeeping? Do you clean offices in my area? Clear answers can help customers decide whether to request a quote.",
      "introTitle": "Turn service questions into better-qualified cleaning enquiries",
      "intro": "People comparing cleaning companies often ask what the service includes, how prices are calculated, whether extras are available and which areas the team covers. Respondo AI can answer from the cleaning company's own approved descriptions of domestic cleaning, commercial cleaning, move-out cleaning or other real services. If a quote depends on floor area, condition of the property, travel distance or cleaning frequency, a chatbot should not fabricate a final price. It can instead help the customer describe the job and prepare a useful enquiry.",
      "features": [
        [
          "Clear scope for different cleaning services",
          "Regular house cleaning, end-of-tenancy cleaning, window cleaning and office cleaning can each have different inclusions. Answers should reflect only your confirmed service list and conditions."
        ],
        [
          "Collect the details a quote needs",
          "The bot can guide visitors to provide their contact details, property size, location, preferred date and type of cleaning. It should only quote a fixed price when your company has supplied the pricing rules."
        ],
        [
          "Service areas and practical arrangements",
          "Customers can check published service areas, opening hours, cancellation policies and access instructions when those details have been approved and kept current by the business."
        ],
        [
          "Escalate specialist or safety-related requests",
          "Post-damage cleaning, specialist surfaces and chemical safety may require a trained employee. A chatbot should hand those questions over, not invent cleaning or safety instructions."
        ]
      ],
      "faq": [
        [
          "Can an AI chatbot calculate a house-cleaning quote?",
          "It can provide a company-approved hourly rate or pricing rule and request missing information. It should not make up a personalised final price."
        ],
        [
          "Can it tell customers whether windows are included in a move-out clean?",
          "Only if that inclusion is stated in the cleaning company's approved service information. Packages differ between businesses."
        ],
        [
          "Can the chatbot capture quote requests?",
          "It can support collecting customer contact details and direct them to the company's configured quote process. The company remains responsible for confirming the actual scope and price."
        ],
        [
          "Does it work for commercial office cleaners too?",
          "Yes, when the company supplies reliable service descriptions for offices, retail spaces or other sites."
        ]
      ],
      "closing": "Make your service scope and booking process clear before an enquiry arrives. Use your cleaning company's real prices and policies, and escalate requests requiring an individual assessment."
    }
  }
};
Object.assign(pages, {
  "/muuttopalvelu-chatbot": {
    "fi": {
      "title": "Chatbot muuttopalvelulle | Respondo AI",
      "description": "Asiakas tarvitsee muuttoarvion, mutta osoitteet, tavaramäärä ja kantomatkat puuttuvat usein ensimmäisestä viestistä.",
      "tag": "Muuttopalvelut",
      "h1": "Chatbot muuttopalvelulle",
      "lead": "Asiakas tarvitsee muuttoarvion, mutta osoitteet, tavaramäärä ja kantomatkat puuttuvat usein ensimmäisestä viestistä.",
      "introTitle": "Tarjouspyynnön esikartoitus",
      "intro": "Botti voi kertoa yrityksen vahvistamat palvelualueet, pakkauspalvelut ja muuttolaatikoiden vuokrausehdot. Se kysyy lähtö- ja kohdeosoitteet, kerrokset, hissit, tavaramäärän ja toivotun päivän. Työntekijä saa yhteenvedon hinnoitteluun; lopullista hintaa tai vapaata aikaa ei luvata ilman vahvistusta.",
      "features": [
        [
          "Esimerkkikeskustelu",
          "Asiakas: Paljonko kaksion muutto maksaa? Botti: Mistä osoitteesta minne muutetaan, onko kummassakin hissi ja mikä päivä sopisi?"
        ],
        [
          "Laskennallinen ajansäästö",
          "30 tarjouspyyntöä × (8 − 3) min = 150 min/kk eli 2,5 tuntia. Oletus: työntekijä tarkistaa jokaisen yhteenvedon. Tämä on laskennallinen esimerkki, ei toteutunut säästö tai lupaus."
        ]
      ],
      "faq": [
        [
          "Voiko botti laskea muuton hinnan?",
          "Vain yrityksen hyväksymillä hinnoittelusäännöillä. Muussa tapauksessa kerätään lähtötiedot ihmisen laskettavaksi."
        ],
        [
          "Voiko asiakas kysyä muuttolaatikoista?",
          "Kyllä, yrityksen vahvistamien vuokrausehtojen ja saatavuustiedon perusteella."
        ]
      ],
      "closing": "Pyydä demo ja testaa oman yrityksesi oikeilla tiedoilla."
    },
    "sv": {
      "title": "Chatbot för flyttföretag | Respondo AI",
      "description": "En flyttförfrågan saknar ofta adresser, bohagets volym och uppgifter om bäravstånd.",
      "tag": "Flyttjänster",
      "h1": "Chatbot för flyttföretag",
      "lead": "En flyttförfrågan saknar ofta adresser, bohagets volym och uppgifter om bäravstånd.",
      "introTitle": "Förbered en flyttoffert",
      "intro": "Botten kan beskriva företagets bekräftade serviceområden, packning och hyra av flyttlådor. Den frågar efter adresser, våningar, hiss, mängd och önskat datum. Personalen får ett underlag för prisberäkning; slutpris och tillgänglighet kräver bekräftelse.",
      "features": [
        [
          "Exempeldialog",
          "Kund: Vad kostar flytt av en tvåa? Bot: Mellan vilka adresser, finns hiss och vilket datum önskar du?"
        ],
        [
          "Beräknad tidsbesparing",
          "30 förfrågningar × (8 − 3) min = 150 min/månad. Antagande: personalen granskar varje sammanfattning. Detta är ett räkneexempel, inte en garanti eller uppmätt besparing."
        ]
      ],
      "faq": [
        [
          "Kan botten räkna ut priset?",
          "Endast enligt godkända prisregler; annars samlar den underlag för personalen."
        ],
        [
          "Kan kunden fråga om flyttlådor?",
          "Ja, utifrån bekräftade hyresvillkor och uppgifter om tillgänglighet."
        ]
      ],
      "closing": "Boka en demo och testa med företagets verkliga uppgifter."
    },
    "en": {
      "title": "Chatbot for moving companies | Respondo AI",
      "description": "Initial moving enquiries often omit addresses, furniture volume and carrying distances.",
      "tag": "Moving services",
      "h1": "Chatbot for moving companies",
      "lead": "Initial moving enquiries often omit addresses, furniture volume and carrying distances.",
      "introTitle": "Prepare a usable moving quote request",
      "intro": "The bot can explain approved coverage, packing services and box rental terms. Ask for origin and destination, floors, lifts, volume and preferred date. Staff receive a summary for quoting; no final price or availability is promised without verification.",
      "features": [
        [
          "Example conversation",
          "Customer: How much to move a one-bedroom apartment? Bot: Which addresses, are there lifts, and what date would you prefer?"
        ],
        [
          "Illustrative time saving",
          "30 enquiries × (8 − 3) min = 150 min/month. Assumption: staff review every summary. This is an illustrative calculation, not a measured result or guarantee."
        ]
      ],
      "faq": [
        [
          "Can the bot calculate a moving price?",
          "Only from approved pricing rules; otherwise collect details for a human quote."
        ],
        [
          "Can customers ask about moving boxes?",
          "Yes, using confirmed rental terms and availability information."
        ]
      ],
      "closing": "Request a demo and test using your real business information."
    }
  },
  "/remontti-chatbot": {
    "fi": {
      "title": "Chatbot remonttiyritykselle | Respondo AI",
      "description": "Kylpyhuone- ja keittiöremonttien tarjouspyynnöt jäävät usein epätarkoiksi, kun pinta-ala ja työn rajaus eivät ole selvillä.",
      "tag": "Remontti ja rakentaminen",
      "h1": "Chatbot remonttiyritykselle",
      "lead": "Kylpyhuone- ja keittiöremonttien tarjouspyynnöt jäävät usein epätarkoiksi, kun pinta-ala ja työn rajaus eivät ole selvillä.",
      "introTitle": "Rajaa remontti ennen arviokäyntiä",
      "intro": "Kerro vahvistetut palvelut ja toimialueet. Kysy kohteen tyyppi, työn laajuus, pinta-ala, aikataulu sekä mahdollinen kartoitustarve. Työntekijä arvioi tekniset ratkaisut, luvanvaraisuuden ja hinnan; botti ei anna sitovaa kustannusarviota puutteellisista tiedoista.",
      "features": [
        [
          "Esimerkkikeskustelu",
          "Asiakas: Voitteko uusia kylpyhuoneen? Botti: Missä kohde sijaitsee, kuinka suuri kylpyhuone on ja haetteko kokonaisremonttia vai osittaista uusimista?"
        ],
        [
          "Laskennallinen ajansäästö",
          "20 pyyntöä × (12 − 5) min = 140 min/kk. Oletus: esikartoitus säästää seitsemän minuuttia jokaista pyyntöä kohti. Tämä on laskennallinen esimerkki, ei toteutunut säästö tai lupaus."
        ]
      ],
      "faq": [
        [
          "Voiko botti antaa sitovan tarjouksen?",
          "Ei ilman yrityksen hyväksymää hinnoittelua ja tarvittavia kohdetietoja."
        ],
        [
          "Voiko se sopia kartoituskäynnin?",
          "Se voi kerätä toiveajan ja yhteystiedot tai näyttää vahvistetut ajat, jos ajanvaraus on määritetty."
        ]
      ],
      "closing": "Pyydä demo ja testaa oman yrityksesi oikeilla tiedoilla."
    },
    "sv": {
      "title": "Chatbot för renoveringsföretag | Respondo AI",
      "description": "Förfrågningar om köks- och badrumsrenovering saknar ofta yta och tydlig arbetsomfattning.",
      "tag": "Renovering och bygg",
      "h1": "Chatbot för renoveringsföretag",
      "lead": "Förfrågningar om köks- och badrumsrenovering saknar ofta yta och tydlig arbetsomfattning.",
      "introTitle": "Avgränsa arbetet före platsbesök",
      "intro": "Visa bekräftade tjänster och områden. Fråga om byggnadstyp, omfattning, yta, tidplan och behov av platsbesök. Personal bedömer tekniska lösningar, tillstånd och pris; botten lovar inte ett bindande pris utan underlag.",
      "features": [
        [
          "Exempeldialog",
          "Kund: Kan ni renovera badrummet? Bot: Var finns objektet, hur stort är badrummet och gäller det en hel eller delvis renovering?"
        ],
        [
          "Beräknad tidsbesparing",
          "20 förfrågningar × (12 − 5) min = 140 min/månad. Antagande: förkartläggning sparar sju minuter per ärende. Detta är ett räkneexempel, inte en garanti eller uppmätt besparing."
        ]
      ],
      "faq": [
        [
          "Kan botten lämna bindande offert?",
          "Inte utan godkända prisregler och nödvändiga uppgifter."
        ],
        [
          "Kan den ordna ett platsbesök?",
          "Den kan samla önskad tid och kontaktuppgifter eller visa bekräftade tider om bokning är konfigurerad."
        ]
      ],
      "closing": "Boka en demo och testa med företagets verkliga uppgifter."
    },
    "en": {
      "title": "Chatbot for renovation contractors | Respondo AI",
      "description": "Kitchen and bathroom enquiries often lack floor area and a clear work scope.",
      "tag": "Renovation and construction",
      "h1": "Chatbot for renovation contractors",
      "lead": "Kitchen and bathroom enquiries often lack floor area and a clear work scope.",
      "introTitle": "Clarify scope before a site visit",
      "intro": "Explain confirmed services and coverage. Ask about property type, scope, area, timeline and site survey needs. Staff assess technical solutions, permits and price; the bot should not give a binding quote from incomplete information.",
      "features": [
        [
          "Example conversation",
          "Customer: Can you renovate our bathroom? Bot: Where is the property, what is the bathroom size, and do you need a full or partial renovation?"
        ],
        [
          "Illustrative time saving",
          "20 enquiries × (12 − 5) min = 140 min/month. Assumption: prequalification saves seven minutes per request. This is an illustrative calculation, not a measured result or guarantee."
        ]
      ],
      "faq": [
        [
          "Can the bot issue a binding quote?",
          "Not without approved pricing rules and necessary project details."
        ],
        [
          "Can it arrange a site survey?",
          "It can collect preferred times and contact details or show verified slots when configured."
        ]
      ],
      "closing": "Request a demo and test using your real business information."
    }
  },
  "/sahkoliike-chatbot": {
    "fi": {
      "title": "Chatbot sähköliikkeelle | Respondo AI",
      "description": "Asiakkaat kysyvät latausasemista, valaisimista ja huoltotöistä, mutta asennuspaikan tiedot puuttuvat usein.",
      "tag": "Sähköasennukset",
      "h1": "Chatbot sähköliikkeelle",
      "lead": "Asiakkaat kysyvät latausasemista, valaisimista ja huoltotöistä, mutta asennuspaikan tiedot puuttuvat usein.",
      "introTitle": "Kerää turvallinen työpyyntö",
      "intro": "Vastaa yrityksen hyväksymistä asennuspalveluista, palvelualueesta ja yhteydenottotavoista. Kysy kohteen tyyppi, työn kuvaus, sijainti ja aikataulu. Sähköalan ammattilainen arvioi toteutuksen, tehon, sähköturvallisuuden ja hinnan; botti ei anna vaarallisia asennusohjeita.",
      "features": [
        [
          "Esimerkkikeskustelu",
          "Asiakas: Asennatteko sähköauton latausasemia? Botti: Onko kyse omakotitalosta vai taloyhtiöstä, missä kohde sijaitsee ja onko laite jo hankittu?"
        ],
        [
          "Laskennallinen ajansäästö",
          "25 pyyntöä × (7 − 3) min = 100 min/kk. Oletus: valmiit perustiedot vähentävät ensimmäistä yhteydenottoa. Tämä on laskennallinen esimerkki, ei toteutunut säästö tai lupaus."
        ]
      ],
      "faq": [
        [
          "Voiko botti arvioida sähköasennuksen turvallisuuden?",
          "Ei. Se ohjaa ammattilaiselle; kiireelliset vaaratilanteet käsitellään yrityksen vahvistamien hätäohjeiden mukaan."
        ],
        [
          "Mitä tietoja tarjouspyyntöön tarvitaan?",
          "Työn tyyppi, kohde, sijainti, aikataulu ja yhteydenottotiedot ovat hyvä lähtökohta."
        ]
      ],
      "closing": "Pyydä demo ja testaa oman yrityksesi oikeilla tiedoilla."
    },
    "sv": {
      "title": "Chatbot för elföretag | Respondo AI",
      "description": "Kunder frågar om laddboxar, belysning och service men uppgifter om installationsplatsen saknas ofta.",
      "tag": "Elinstallation",
      "h1": "Chatbot för elföretag",
      "lead": "Kunder frågar om laddboxar, belysning och service men uppgifter om installationsplatsen saknas ofta.",
      "introTitle": "Samla en säker arbetsförfrågan",
      "intro": "Beskriv godkända tjänster, serviceområden och kontaktvägar. Fråga om objekt, arbete, plats och tidplan. En behörig yrkesperson bedömer installation, effekt, säkerhet och pris; botten ger inga farliga installationsinstruktioner.",
      "features": [
        [
          "Exempeldialog",
          "Kund: Installerar ni laddboxar? Bot: Gäller det villa eller bostadsbolag, var finns objektet och har ni redan köpt laddboxen?"
        ],
        [
          "Beräknad tidsbesparing",
          "25 förfrågningar × (7 − 3) min = 100 min/månad. Antagande: grunduppgifterna förkortar första kontakten. Detta är ett räkneexempel, inte en garanti eller uppmätt besparing."
        ]
      ],
      "faq": [
        [
          "Kan botten bedöma elsäkerhet?",
          "Nej. Den hänvisar till en yrkesperson och följer företagets bekräftade instruktioner vid akuta risker."
        ],
        [
          "Vad behövs för en offert?",
          "Arbetstyp, objekt, plats, tidplan och kontaktuppgifter är en bra början."
        ]
      ],
      "closing": "Boka en demo och testa med företagets verkliga uppgifter."
    },
    "en": {
      "title": "Chatbot for electrical contractors | Respondo AI",
      "description": "Customers ask about EV chargers, lighting and repairs, often without installation-site details.",
      "tag": "Electrical installation",
      "h1": "Chatbot for electrical contractors",
      "lead": "Customers ask about EV chargers, lighting and repairs, often without installation-site details.",
      "introTitle": "Collect a safe service enquiry",
      "intro": "Explain approved services, coverage and contact options. Ask for property type, work description, location and timing. A qualified electrician assesses feasibility, capacity, safety and price; the bot must not provide hazardous installation instructions.",
      "features": [
        [
          "Example conversation",
          "Customer: Do you install EV chargers? Bot: Is this a house or apartment building, where is it located, and do you already own the charger?"
        ],
        [
          "Illustrative time saving",
          "25 enquiries × (7 − 3) min = 100 min/month. Assumption: complete basic information shortens initial follow-up. This is an illustrative calculation, not a measured result or guarantee."
        ]
      ],
      "faq": [
        [
          "Can the bot assess electrical safety?",
          "No. Refer to a professional and follow confirmed emergency guidance."
        ],
        [
          "What information is needed for a quote?",
          "Work type, property, location, timing and contact information are a good starting point."
        ]
      ],
      "closing": "Request a demo and test using your real business information."
    }
  },
  "/hotelli-chatbot": {
    "fi": {
      "title": "Chatbot hotellille | Respondo AI",
      "description": "Vastaanotto vastaa toistuvasti sisäänkirjautumiseen, pysäköintiin, aamiaiseen ja lemmikkeihin liittyviin kysymyksiin.",
      "tag": "Hotellit ja majoitus",
      "h1": "Chatbot hotellille",
      "lead": "Vastaanotto vastaa toistuvasti sisäänkirjautumiseen, pysäköintiin, aamiaiseen ja lemmikkeihin liittyviin kysymyksiin.",
      "introTitle": "Auta vierasta ennen varausta ja saapumista",
      "intro": "Vastaa hotellin vahvistamilla käytännöillä, ohjaa viralliseen varauskanavaan ja kerää ryhmävarauksen perustiedot. Kysy päivämäärät, henkilömäärä, huonetoiveet ja yhteydenottokanava. Saatavuus, hinnat ja varausvahvistukset edellyttävät ajantasaista tietolähdettä.",
      "features": [
        [
          "Esimerkkikeskustelu",
          "Asiakas: Voimmeko varata huoneita 12 hengelle? Botti: Mitkä ovat saapumis- ja lähtöpäivänne ja montako huonetta tarvitsette?"
        ],
        [
          "Laskennallinen ajansäästö",
          "60 kysymystä × (4 − 1) min = 180 min/kk. Oletus: vastaus on oikein ja työntekijän jälkityö vie keskimäärin minuutin. Tämä on laskennallinen esimerkki, ei toteutunut säästö tai lupaus."
        ]
      ],
      "faq": [
        [
          "Voiko botti vahvistaa hotellivarauksen?",
          "Vain kun varausjärjestelmä antaa vahvistetun saatavuuden ja varausvahvistuksen."
        ],
        [
          "Voiko vieras kysyä eri kielillä?",
          "Kyllä, suomeksi, ruotsiksi tai englanniksi hotellin vahvistamilla tiedoilla."
        ]
      ],
      "closing": "Pyydä demo ja testaa oman yrityksesi oikeilla tiedoilla."
    },
    "sv": {
      "title": "Chatbot för hotell | Respondo AI",
      "description": "Receptionen får återkommande frågor om incheckning, parkering, frukost och husdjur.",
      "tag": "Hotell och boende",
      "h1": "Chatbot för hotell",
      "lead": "Receptionen får återkommande frågor om incheckning, parkering, frukost och husdjur.",
      "introTitle": "Hjälp gästen före bokning och ankomst",
      "intro": "Svara utifrån bekräftade hotellrutiner, länka till officiell bokning och samla grunduppgifter för gruppbokningar. Fråga om datum, gäster, rum och kontaktväg. Priser, tillgänglighet och bekräftelse kräver aktuella uppgifter.",
      "features": [
        [
          "Exempeldialog",
          "Kund: Kan vi boka rum för 12 personer? Bot: Vilka ankomst- och avresedatum gäller och hur många rum behöver ni?"
        ],
        [
          "Beräknad tidsbesparing",
          "60 frågor × (4 − 1) min = 180 min/månad. Antagande: korrekta svar och en minuts efterarbete per fråga. Detta är ett räkneexempel, inte en garanti eller uppmätt besparing."
        ]
      ],
      "faq": [
        [
          "Kan botten bekräfta en hotellbokning?",
          "Endast när bokningssystemet ger verifierad tillgänglighet och bekräftelse."
        ],
        [
          "Kan gäster fråga på olika språk?",
          "Ja, på finska, svenska och engelska med hotellets godkända uppgifter."
        ]
      ],
      "closing": "Boka en demo och testa med företagets verkliga uppgifter."
    },
    "en": {
      "title": "Chatbot for hotels | Respondo AI",
      "description": "Reception teams repeatedly answer questions about check-in, parking, breakfast and pets.",
      "tag": "Hotels and accommodation",
      "h1": "Chatbot for hotels",
      "lead": "Reception teams repeatedly answer questions about check-in, parking, breakfast and pets.",
      "introTitle": "Help guests before booking and arrival",
      "intro": "Use confirmed hotel policies, link to official booking and collect group enquiry details. Ask for dates, guests, room requirements and contact channel. Rates, availability and booking confirmations require current data.",
      "features": [
        [
          "Example conversation",
          "Customer: Can we book rooms for 12 people? Bot: What are your arrival and departure dates, and how many rooms do you need?"
        ],
        [
          "Illustrative time saving",
          "60 enquiries × (4 − 1) min = 180 min/month. Assumption: correct answers and one minute of staff follow-up each. This is an illustrative calculation, not a measured result or guarantee."
        ]
      ],
      "faq": [
        [
          "Can the bot confirm hotel bookings?",
          "Only when the booking system provides verified availability and confirmation."
        ],
        [
          "Can guests ask in different languages?",
          "Yes, in Finnish, Swedish and English using approved hotel information."
        ]
      ],
      "closing": "Request a demo and test using your real business information."
    }
  }
});
// Industry-specific use cases, example conversations and explicitly hypothetical time savings.
Object.assign(pages, {
  "/rakennusliike-chatbot": {
    "fi": {
      "title": "AI-chatbot rakennusliikkeelle – uudisrakentamisen tarjouspyyntö | Respondo AI",
      "description": "Uudisrakentamisen tarjouspyyntö. Esittele yrityksen toteuttamat rakennustyöt, urakkamuodot ja palvelualueet hyväksyttyjen tietojen perusteella.",
      "tag": "RAKENNUSLIIKKEET",
      "h1": "AI-chatbot rakennusliikkeelle",
      "lead": "Respondo AI voi auttaa verkkosivujen asiakkaita yrityksesi omilla hyväksytyillä tiedoilla.",
      "introTitle": "Uudisrakentamisen tarjouspyyntö",
      "intro": "Rakennushankkeen alkuvaiheessa asiakas tarvitsee usein tietoa urakan laajuudesta, toimialueesta ja siitä, mitä suunnitelmia tarjouksen laatiminen edellyttää.",
      "features": [
        [
          "Yrityksen omat tiedot",
          "Esittele yrityksen toteuttamat rakennustyöt, urakkamuodot ja palvelualueet hyväksyttyjen tietojen perusteella."
        ],
        [
          "Yhteydenotto valmiina yhteenvetona",
          "Kerää kohteen kunta, rakennustyyppi, alustava laajuus, tavoiteaikataulu ja tieto olemassa olevista piirustuksista. Välitä ne tarjouslaskijalle."
        ],
        [
          "Esimerkki asiakaskeskustelusta",
          "Asiakas: Voitteko rakentaa omakotitalon avaimet käteen? Botti: Tarkistan, kuuluuko avaimet käteen -urakka palveluihimme. Missä kunnassa kohde sijaitsee ja onko suunnitelmia jo laadittu?"
        ],
        [
          "Laskennallinen ajansäästö",
          "30 × (10 − 4) = 180 min/kk. Jos kuukaudessa on 30 tällaista yhteydenottoa tai kysymystä ja käsittely lyhenee 10 minuutista 4 minuuttiin, laskennallinen säästö on 180 minuuttia kuukaudessa. Oletus: työntekijä tarkistaa tarvittavat tiedot. Todellinen säästö riippuu vastausten laadusta ja käyttömäärästä."
        ],
        [
          "Rajaukset ja ihmisen rooli",
          "Älä anna sitovaa urakkahintaa tai teknistä rakennusohjetta ilman ammattilaisen arviota."
        ]
      ],
      "faq": [
        [
          "Mihin asiakaskysymyksiin botti voi vastata?",
          "Esittele yrityksen toteuttamat rakennustyöt, urakkamuodot ja palvelualueet hyväksyttyjen tietojen perusteella."
        ],
        [
          "Miten yhteydenotto käsitellään?",
          "Kerää kohteen kunta, rakennustyyppi, alustava laajuus, tavoiteaikataulu ja tieto olemassa olevista piirustuksista. Välitä ne tarjouslaskijalle."
        ],
        [
          "Mitä botti ei saa tehdä?",
          "Älä anna sitovaa urakkahintaa tai teknistä rakennusohjetta ilman ammattilaisen arviota."
        ]
      ],
      "closing": "Pyydä demo ja testaa keskustelua oman yrityksesi todellisilla asiakaskysymyksillä."
    },
    "sv": {
      "title": "AI-chatbot för byggföretag | Respondo AI",
      "description": "Offertförfrågningar för nybyggnad. Presentera företagets byggtjänster, entreprenadformer och serviceområden med godkänd information.",
      "tag": "BYGGFÖRETAG",
      "h1": "AI-chatbot för byggföretag",
      "lead": "Respondo AI kan hjälpa webbplatsens kunder med företagets egna godkända uppgifter.",
      "introTitle": "Offertförfrågningar för nybyggnad",
      "intro": "I början av ett byggprojekt behöver kunden veta entreprenadens omfattning, verksamhetsområde och vilka handlingar som behövs för en offert.",
      "features": [
        [
          "Företagets egna uppgifter",
          "Presentera företagets byggtjänster, entreprenadformer och serviceområden med godkänd information."
        ],
        [
          "Kontaktförfrågan med sammanfattning",
          "Samla kommun, byggnadstyp, preliminär omfattning, önskad tidplan och information om ritningar. Skicka underlaget till kalkylatorn."
        ],
        [
          "Exempel på kunddialog",
          "Kund: Bygger ni nyckelfärdiga egnahemshus? Bot: Jag kontrollerar om totalentreprenad ingår. I vilken kommun ligger projektet, och finns det ritningar?"
        ],
        [
          "Beräknad tidsbesparing",
          "30 × (10 − 4) = 180 min/mån. Om 30 sådana frågor eller förfrågningar per månad tar 4 minuter istället för 10, blir den beräknade besparingen 180 minuter per månad. Antagande: personalen kontrollerar nödvändiga uppgifter. Det faktiska utfallet beror på svarskvalitet och användning."
        ],
        [
          "Begränsningar och personalens roll",
          "Lova inte ett bindande entreprenadpris eller ge tekniska bygganvisningar utan fackmannens bedömning."
        ]
      ],
      "faq": [
        [
          "Vilka frågor kan botten besvara?",
          "Presentera företagets byggtjänster, entreprenadformer och serviceområden med godkänd information."
        ],
        [
          "Hur hanteras en kontaktförfrågan?",
          "Samla kommun, byggnadstyp, preliminär omfattning, önskad tidplan och information om ritningar. Skicka underlaget till kalkylatorn."
        ],
        [
          "Vad får botten inte göra?",
          "Lova inte ett bindande entreprenadpris eller ge tekniska bygganvisningar utan fackmannens bedömning."
        ]
      ],
      "closing": "Boka en demo och testa dialogen med företagets verkliga kundfrågor."
    },
    "en": {
      "title": "AI chatbot for construction companies | Respondo AI",
      "description": "New construction enquiries. Explain approved construction services, contract types and service areas.",
      "tag": "CONSTRUCTION COMPANIES",
      "h1": "AI chatbot for construction companies",
      "lead": "Respondo AI can assist website visitors using your business’s approved information.",
      "introTitle": "New construction enquiries",
      "intro": "Early-stage clients need to understand project scope, service area and which plans are required before a quotation can be prepared.",
      "features": [
        [
          "Approved company information",
          "Explain approved construction services, contract types and service areas."
        ],
        [
          "A structured enquiry summary",
          "Collect municipality, building type, approximate scope, target schedule and whether drawings exist; route the brief to the estimator."
        ],
        [
          "Example customer conversation",
          "Customer: Do you build turnkey homes? Bot: I can check whether turnkey projects are offered. Where is the site, and do you already have plans?"
        ],
        [
          "Illustrative time savings",
          "30 × (10 − 4) = 180 min/month. With 30 such enquiries or questions per month, reducing handling time from 10 to 4 minutes gives an illustrative saving of 180 minutes per month. Assumption: staff review the necessary information. Actual results depend on response quality and usage."
        ],
        [
          "Limits and human review",
          "Do not promise a binding construction price or give technical building instructions without professional review."
        ]
      ],
      "faq": [
        [
          "What can the chatbot answer?",
          "Explain approved construction services, contract types and service areas."
        ],
        [
          "How is an enquiry handled?",
          "Collect municipality, building type, approximate scope, target schedule and whether drawings exist; route the brief to the estimator."
        ],
        [
          "What must the bot not do?",
          "Do not promise a binding construction price or give technical building instructions without professional review."
        ]
      ],
      "closing": "Request a demo and test the conversation against your real business questions."
    }
  },
  "/kiinteistonvalittaja-chatbot": {
    "fi": {
      "title": "AI-chatbot kiinteistönvälittäjälle – asunnon myynti ja esittelyt | Respondo AI",
      "description": "Asunnon myynti ja esittelyt. Kerro julkaistut välityspalvelut, toimialueet ja kohdekohtaiset yhteystiedot; linkitä ajantasaisiin myynti-ilmoituksiin.",
      "tag": "KIINTEISTÖNVÄLITTÄJÄT",
      "h1": "AI-chatbot kiinteistönvälittäjälle",
      "lead": "Respondo AI voi auttaa verkkosivujen asiakkaita yrityksesi omilla hyväksytyillä tiedoilla.",
      "introTitle": "Asunnon myynti ja esittelyt",
      "intro": "Asunnon myyjä haluaa selvittää välityspalvelun, alueen ja arviointikäynnin. Ostaja puolestaan etsii tietoa esittelystä, kohteesta ja yhteyshenkilöstä.",
      "features": [
        [
          "Yrityksen omat tiedot",
          "Kerro julkaistut välityspalvelut, toimialueet ja kohdekohtaiset yhteystiedot; linkitä ajantasaisiin myynti-ilmoituksiin."
        ],
        [
          "Yhteydenotto valmiina yhteenvetona",
          "Kerää myyntiarviota varten asunnon tyyppi, kunta, arvioitu koko ja toivottu yhteydenottoaika. Välittäjä tarkistaa yhteenvedon."
        ],
        [
          "Esimerkki asiakaskeskustelusta",
          "Asiakas: Haluaisin myydä kaksioni. Botti: Missä kaupungissa asunto on ja haluatko, että välittäjä ottaa yhteyttä arviointikäynnistä?"
        ],
        [
          "Laskennallinen ajansäästö",
          "35 × (8 − 3) = 175 min/kk. Jos kuukaudessa on 35 tällaista yhteydenottoa tai kysymystä ja käsittely lyhenee 8 minuutista 3 minuuttiin, laskennallinen säästö on 175 minuuttia kuukaudessa. Oletus: työntekijä tarkistaa tarvittavat tiedot. Todellinen säästö riippuu vastausten laadusta ja käyttömäärästä."
        ],
        [
          "Rajaukset ja ihmisen rooli",
          "Älä anna automaattista sitovaa hinta-arviota tai väitä kohteen olevan vapaa ilman vahvistettua saatavuustietoa."
        ]
      ],
      "faq": [
        [
          "Mihin asiakaskysymyksiin botti voi vastata?",
          "Kerro julkaistut välityspalvelut, toimialueet ja kohdekohtaiset yhteystiedot; linkitä ajantasaisiin myynti-ilmoituksiin."
        ],
        [
          "Miten yhteydenotto käsitellään?",
          "Kerää myyntiarviota varten asunnon tyyppi, kunta, arvioitu koko ja toivottu yhteydenottoaika. Välittäjä tarkistaa yhteenvedon."
        ],
        [
          "Mitä botti ei saa tehdä?",
          "Älä anna automaattista sitovaa hinta-arviota tai väitä kohteen olevan vapaa ilman vahvistettua saatavuustietoa."
        ]
      ],
      "closing": "Pyydä demo ja testaa keskustelua oman yrityksesi todellisilla asiakaskysymyksillä."
    },
    "sv": {
      "title": "AI-chatbot för fastighetsmäklare | Respondo AI",
      "description": "Bostadsförsäljning och visningar. Beskriv publicerade tjänster och områden och länka till aktuella bostadsannonser.",
      "tag": "FASTIGHETSMÄKLARE",
      "h1": "AI-chatbot för fastighetsmäklare",
      "lead": "Respondo AI kan hjälpa webbplatsens kunder med företagets egna godkända uppgifter.",
      "introTitle": "Bostadsförsäljning och visningar",
      "intro": "Säljaren vill veta vilka förmedlingstjänster och värderingsbesök som erbjuds; köparen letar efter visningar och rätt kontaktperson.",
      "features": [
        [
          "Företagets egna uppgifter",
          "Beskriv publicerade tjänster och områden och länka till aktuella bostadsannonser."
        ],
        [
          "Kontaktförfrågan med sammanfattning",
          "Samla bostadstyp, kommun, ungefärlig storlek och önskad kontakttid för värdering. Mäklaren granskar sammanfattningen."
        ],
        [
          "Exempel på kunddialog",
          "Kund: Jag vill sälja min tvåa. Bot: I vilken stad finns bostaden, och vill du bli kontaktad om ett värderingsbesök?"
        ],
        [
          "Beräknad tidsbesparing",
          "35 × (8 − 3) = 175 min/mån. Om 35 sådana frågor eller förfrågningar per månad tar 3 minuter istället för 8, blir den beräknade besparingen 175 minuter per månad. Antagande: personalen kontrollerar nödvändiga uppgifter. Det faktiska utfallet beror på svarskvalitet och användning."
        ],
        [
          "Begränsningar och personalens roll",
          "Ge ingen bindande värdering eller obekräftad information om tillgänglighet."
        ]
      ],
      "faq": [
        [
          "Vilka frågor kan botten besvara?",
          "Beskriv publicerade tjänster och områden och länka till aktuella bostadsannonser."
        ],
        [
          "Hur hanteras en kontaktförfrågan?",
          "Samla bostadstyp, kommun, ungefärlig storlek och önskad kontakttid för värdering. Mäklaren granskar sammanfattningen."
        ],
        [
          "Vad får botten inte göra?",
          "Ge ingen bindande värdering eller obekräftad information om tillgänglighet."
        ]
      ],
      "closing": "Boka en demo och testa dialogen med företagets verkliga kundfrågor."
    },
    "en": {
      "title": "AI chatbot for real estate agencies | Respondo AI",
      "description": "Property sales and viewings. Explain published brokerage services and areas, with links to current listings.",
      "tag": "REAL ESTATE AGENCIES",
      "h1": "AI chatbot for real estate agencies",
      "lead": "Respondo AI can assist website visitors using your business’s approved information.",
      "introTitle": "Property sales and viewings",
      "intro": "Sellers need to understand agency services and valuation visits; buyers look for viewings and the right contact person.",
      "features": [
        [
          "Approved company information",
          "Explain published brokerage services and areas, with links to current listings."
        ],
        [
          "A structured enquiry summary",
          "Collect property type, municipality, approximate floor area and preferred contact time for a valuation. The agent reviews the summary."
        ],
        [
          "Example customer conversation",
          "Customer: I want to sell my one-bedroom flat. Bot: Which city is it in, and would you like an agent to contact you about a valuation visit?"
        ],
        [
          "Illustrative time savings",
          "35 × (8 − 3) = 175 min/month. With 35 such enquiries or questions per month, reducing handling time from 8 to 3 minutes gives an illustrative saving of 175 minutes per month. Assumption: staff review the necessary information. Actual results depend on response quality and usage."
        ],
        [
          "Limits and human review",
          "Do not provide a binding valuation or unverified availability."
        ]
      ],
      "faq": [
        [
          "What can the chatbot answer?",
          "Explain published brokerage services and areas, with links to current listings."
        ],
        [
          "How is an enquiry handled?",
          "Collect property type, municipality, approximate floor area and preferred contact time for a valuation. The agent reviews the summary."
        ],
        [
          "What must the bot not do?",
          "Do not provide a binding valuation or unverified availability."
        ]
      ],
      "closing": "Request a demo and test the conversation against your real business questions."
    }
  },
  "/autoliike-chatbot": {
    "fi": {
      "title": "AI-chatbot autoliikkeelle – ajoneuvokyselyt ja koeajot | Respondo AI",
      "description": "Ajoneuvokyselyt ja koeajot. Ohjaa ajantasaiseen ajoneuvoilmoitukseen ja kerro vahvistetut varusteet, hinta ja liikkeen yhteystiedot.",
      "tag": "AUTOLIIKKEET",
      "h1": "AI-chatbot autoliikkeelle",
      "lead": "Respondo AI voi auttaa verkkosivujen asiakkaita yrityksesi omilla hyväksytyillä tiedoilla.",
      "introTitle": "Ajoneuvokyselyt ja koeajot",
      "intro": "Auton ostaja vertailee varustelua, käyttövoimaa ja hintaa sekä etsii koeajomahdollisuutta. Myyjä tarvitsee lähtötiedot ennen vaihtoauton arviointia.",
      "features": [
        [
          "Yrityksen omat tiedot",
          "Ohjaa ajantasaiseen ajoneuvoilmoitukseen ja kerro vahvistetut varusteet, hinta ja liikkeen yhteystiedot."
        ],
        [
          "Yhteydenotto valmiina yhteenvetona",
          "Kerää kiinnostava ajoneuvo, ostajan aikataulu sekä mahdollisen vaihtoauton merkki, malli ja vuosimalli. Välitä koeajo- tai yhteydenottopyyntö myyjälle."
        ],
        [
          "Esimerkki asiakaskeskustelusta",
          "Asiakas: Voiko tähän autoon saada koeajon? Botti: Mistä autosta olet kiinnostunut ja mikä päivä sopisi? Myyjä vahvistaa ajan."
        ],
        [
          "Laskennallinen ajansäästö",
          "50 × (6 − 2) = 200 min/kk. Jos kuukaudessa on 50 tällaista yhteydenottoa tai kysymystä ja käsittely lyhenee 6 minuutista 2 minuuttiin, laskennallinen säästö on 200 minuuttia kuukaudessa. Oletus: työntekijä tarkistaa tarvittavat tiedot. Todellinen säästö riippuu vastausten laadusta ja käyttömäärästä."
        ],
        [
          "Rajaukset ja ihmisen rooli",
          "Älä lupaa rahoituksen hyväksyntää, vaihtoauton lopullista arvoa tai varastotilannetta ilman vahvistusta."
        ]
      ],
      "faq": [
        [
          "Mihin asiakaskysymyksiin botti voi vastata?",
          "Ohjaa ajantasaiseen ajoneuvoilmoitukseen ja kerro vahvistetut varusteet, hinta ja liikkeen yhteystiedot."
        ],
        [
          "Miten yhteydenotto käsitellään?",
          "Kerää kiinnostava ajoneuvo, ostajan aikataulu sekä mahdollisen vaihtoauton merkki, malli ja vuosimalli. Välitä koeajo- tai yhteydenottopyyntö myyjälle."
        ],
        [
          "Mitä botti ei saa tehdä?",
          "Älä lupaa rahoituksen hyväksyntää, vaihtoauton lopullista arvoa tai varastotilannetta ilman vahvistusta."
        ]
      ],
      "closing": "Pyydä demo ja testaa keskustelua oman yrityksesi todellisilla asiakaskysymyksillä."
    },
    "sv": {
      "title": "AI-chatbot för bilhandlare | Respondo AI",
      "description": "Bilfrågor och provkörning. Länka till aktuell bilannons och beskriv bekräftad utrustning, pris och kontaktuppgifter.",
      "tag": "BILHANDLARE",
      "h1": "AI-chatbot för bilhandlare",
      "lead": "Respondo AI kan hjälpa webbplatsens kunder med företagets egna godkända uppgifter.",
      "introTitle": "Bilfrågor och provkörning",
      "intro": "Bilköparen jämför utrustning, drivlina och pris samt vill provköra. Säljaren behöver grunduppgifter innan en inbytesvärdering.",
      "features": [
        [
          "Företagets egna uppgifter",
          "Länka till aktuell bilannons och beskriv bekräftad utrustning, pris och kontaktuppgifter."
        ],
        [
          "Kontaktförfrågan med sammanfattning",
          "Samla intressant fordon, köptidpunkt och eventuellt inbytesbilens märke, modell och årsmodell. Skicka en provkörnings- eller kontaktförfrågan till säljaren."
        ],
        [
          "Exempel på kunddialog",
          "Kund: Kan jag provköra bilen? Bot: Vilken bil gäller det och vilken dag passar? Säljaren bekräftar tiden."
        ],
        [
          "Beräknad tidsbesparing",
          "50 × (6 − 2) = 200 min/mån. Om 50 sådana frågor eller förfrågningar per månad tar 2 minuter istället för 6, blir den beräknade besparingen 200 minuter per månad. Antagande: personalen kontrollerar nödvändiga uppgifter. Det faktiska utfallet beror på svarskvalitet och användning."
        ],
        [
          "Begränsningar och personalens roll",
          "Lova inte finansiering, slutligt inbytesvärde eller obekräftat lagersaldo."
        ]
      ],
      "faq": [
        [
          "Vilka frågor kan botten besvara?",
          "Länka till aktuell bilannons och beskriv bekräftad utrustning, pris och kontaktuppgifter."
        ],
        [
          "Hur hanteras en kontaktförfrågan?",
          "Samla intressant fordon, köptidpunkt och eventuellt inbytesbilens märke, modell och årsmodell. Skicka en provkörnings- eller kontaktförfrågan till säljaren."
        ],
        [
          "Vad får botten inte göra?",
          "Lova inte finansiering, slutligt inbytesvärde eller obekräftat lagersaldo."
        ]
      ],
      "closing": "Boka en demo och testa dialogen med företagets verkliga kundfrågor."
    },
    "en": {
      "title": "AI chatbot for car dealerships | Respondo AI",
      "description": "Vehicle enquiries and test drives. Link to the current vehicle listing and explain verified specifications, price and contact information.",
      "tag": "CAR DEALERSHIPS",
      "h1": "AI chatbot for car dealerships",
      "lead": "Respondo AI can assist website visitors using your business’s approved information.",
      "introTitle": "Vehicle enquiries and test drives",
      "intro": "Buyers compare equipment, powertrains and prices and look for test drives; staff need initial trade-in details before valuing a vehicle.",
      "features": [
        [
          "Approved company information",
          "Link to the current vehicle listing and explain verified specifications, price and contact information."
        ],
        [
          "A structured enquiry summary",
          "Capture the vehicle of interest, intended purchase date and optional trade-in make, model and year. Send a test-drive or contact request to staff."
        ],
        [
          "Example customer conversation",
          "Customer: Can I test drive this car? Bot: Which vehicle and day work for you? A salesperson will confirm the appointment."
        ],
        [
          "Illustrative time savings",
          "50 × (6 − 2) = 200 min/month. With 50 such enquiries or questions per month, reducing handling time from 6 to 2 minutes gives an illustrative saving of 200 minutes per month. Assumption: staff review the necessary information. Actual results depend on response quality and usage."
        ],
        [
          "Limits and human review",
          "Do not promise finance approval, final trade-in value or unverified stock availability."
        ]
      ],
      "faq": [
        [
          "What can the chatbot answer?",
          "Link to the current vehicle listing and explain verified specifications, price and contact information."
        ],
        [
          "How is an enquiry handled?",
          "Capture the vehicle of interest, intended purchase date and optional trade-in make, model and year. Send a test-drive or contact request to staff."
        ],
        [
          "What must the bot not do?",
          "Do not promise finance approval, final trade-in value or unverified stock availability."
        ]
      ],
      "closing": "Request a demo and test the conversation against your real business questions."
    }
  },
  "/kauneushoitola-chatbot": {
    "fi": {
      "title": "AI-chatbot kauneushoitolalle – hoitojen sisältö ja ajanvaraus | Respondo AI",
      "description": "Hoitojen sisältö ja ajanvaraus. Kerro julkaistut palvelukuvaukset, hinnat ja yleiset varausohjeet. Ohjaa asiakkaat yrityksen omaan ajanvaraukseen.",
      "tag": "KAUNEUSHOITOLAT",
      "h1": "AI-chatbot kauneushoitolalle",
      "lead": "Respondo AI voi auttaa verkkosivujen asiakkaita yrityksesi omilla hyväksytyillä tiedoilla.",
      "introTitle": "Hoitojen sisältö ja ajanvaraus",
      "intro": "Asiakkaat kyselevät hoitojen kestosta, hinnoista, valmistautumisesta ja peruutusehdoista. Hoitaja ei aina voi vastata kesken hoidon.",
      "features": [
        [
          "Yrityksen omat tiedot",
          "Kerro julkaistut palvelukuvaukset, hinnat ja yleiset varausohjeet. Ohjaa asiakkaat yrityksen omaan ajanvaraukseen."
        ],
        [
          "Yhteydenotto valmiina yhteenvetona",
          "Kerää haluttu palvelu, toivottu päivä ja yhteydenottopyyntö. Soveltuvuusarvion tekee hoitolan työntekijä erikseen."
        ],
        [
          "Esimerkki asiakaskeskustelusta",
          "Asiakas: Paljonko ripsihuolto maksaa? Botti: Tarkistan liikkeen hinnaston. Haluatko varata huollon vai kysyä työntekijältä lisätietoa?"
        ],
        [
          "Laskennallinen ajansäästö",
          "45 × (5 − 2) = 135 min/kk. Jos kuukaudessa on 45 tällaista yhteydenottoa tai kysymystä ja käsittely lyhenee 5 minuutista 2 minuuttiin, laskennallinen säästö on 135 minuuttia kuukaudessa. Oletus: työntekijä tarkistaa tarvittavat tiedot. Todellinen säästö riippuu vastausten laadusta ja käyttömäärästä."
        ],
        [
          "Rajaukset ja ihmisen rooli",
          "Älä pyydä terveystietoja, arvioi hoidon lääketieteellistä sopivuutta tai lupaa hoitotuloksia."
        ]
      ],
      "faq": [
        [
          "Mihin asiakaskysymyksiin botti voi vastata?",
          "Kerro julkaistut palvelukuvaukset, hinnat ja yleiset varausohjeet. Ohjaa asiakkaat yrityksen omaan ajanvaraukseen."
        ],
        [
          "Miten yhteydenotto käsitellään?",
          "Kerää haluttu palvelu, toivottu päivä ja yhteydenottopyyntö. Soveltuvuusarvion tekee hoitolan työntekijä erikseen."
        ],
        [
          "Mitä botti ei saa tehdä?",
          "Älä pyydä terveystietoja, arvioi hoidon lääketieteellistä sopivuutta tai lupaa hoitotuloksia."
        ]
      ],
      "closing": "Pyydä demo ja testaa keskustelua oman yrityksesi todellisilla asiakaskysymyksillä."
    },
    "sv": {
      "title": "AI-chatbot för skönhetssalonger | Respondo AI",
      "description": "Behandlingar och tidsbokning. Beskriv publicerade behandlingar, priser och allmänna bokningsvillkor. Länka till salongens bokning.",
      "tag": "SKÖNHETSSALONGER",
      "h1": "AI-chatbot för skönhetssalonger",
      "lead": "Respondo AI kan hjälpa webbplatsens kunder med företagets egna godkända uppgifter.",
      "introTitle": "Behandlingar och tidsbokning",
      "intro": "Kunder frågar om behandlingstid, pris, förberedelser och avbokning medan personalen behandlar andra kunder.",
      "features": [
        [
          "Företagets egna uppgifter",
          "Beskriv publicerade behandlingar, priser och allmänna bokningsvillkor. Länka till salongens bokning."
        ],
        [
          "Kontaktförfrågan med sammanfattning",
          "Samla önskad tjänst, datum och kontaktförfrågan. Personalen bedömer lämpligheten separat."
        ],
        [
          "Exempel på kunddialog",
          "Kund: Vad kostar påfyllning av fransar? Bot: Jag kontrollerar prislistan. Vill du boka eller fråga personalen?"
        ],
        [
          "Beräknad tidsbesparing",
          "45 × (5 − 2) = 135 min/mån. Om 45 sådana frågor eller förfrågningar per månad tar 2 minuter istället för 5, blir den beräknade besparingen 135 minuter per månad. Antagande: personalen kontrollerar nödvändiga uppgifter. Det faktiska utfallet beror på svarskvalitet och användning."
        ],
        [
          "Begränsningar och personalens roll",
          "Begär inte hälsouppgifter, bedöm inte medicinsk lämplighet och lova inga behandlingsresultat."
        ]
      ],
      "faq": [
        [
          "Vilka frågor kan botten besvara?",
          "Beskriv publicerade behandlingar, priser och allmänna bokningsvillkor. Länka till salongens bokning."
        ],
        [
          "Hur hanteras en kontaktförfrågan?",
          "Samla önskad tjänst, datum och kontaktförfrågan. Personalen bedömer lämpligheten separat."
        ],
        [
          "Vad får botten inte göra?",
          "Begär inte hälsouppgifter, bedöm inte medicinsk lämplighet och lova inga behandlingsresultat."
        ]
      ],
      "closing": "Boka en demo och testa dialogen med företagets verkliga kundfrågor."
    },
    "en": {
      "title": "AI chatbot for beauty salons | Respondo AI",
      "description": "Treatment information and bookings. Explain published services, prices and general booking terms. Link to the salon’s booking service.",
      "tag": "BEAUTY SALONS",
      "h1": "AI chatbot for beauty salons",
      "lead": "Respondo AI can assist website visitors using your business’s approved information.",
      "introTitle": "Treatment information and bookings",
      "intro": "Customers ask about duration, price, preparation and cancellation while staff are busy with treatments.",
      "features": [
        [
          "Approved company information",
          "Explain published services, prices and general booking terms. Link to the salon’s booking service."
        ],
        [
          "A structured enquiry summary",
          "Capture the requested service, preferred date and contact request. Staff separately assess suitability."
        ],
        [
          "Example customer conversation",
          "Customer: How much is a lash refill? Bot: I can check the price list. Would you like to book or ask the team a question?"
        ],
        [
          "Illustrative time savings",
          "45 × (5 − 2) = 135 min/month. With 45 such enquiries or questions per month, reducing handling time from 5 to 2 minutes gives an illustrative saving of 135 minutes per month. Assumption: staff review the necessary information. Actual results depend on response quality and usage."
        ],
        [
          "Limits and human review",
          "Do not request health data, assess medical suitability or promise treatment outcomes."
        ]
      ],
      "faq": [
        [
          "What can the chatbot answer?",
          "Explain published services, prices and general booking terms. Link to the salon’s booking service."
        ],
        [
          "How is an enquiry handled?",
          "Capture the requested service, preferred date and contact request. Staff separately assess suitability."
        ],
        [
          "What must the bot not do?",
          "Do not request health data, assess medical suitability or promise treatment outcomes."
        ]
      ],
      "closing": "Request a demo and test the conversation against your real business questions."
    }
  },
  "/matkailuyritys-chatbot": {
    "fi": {
      "title": "AI-chatbot matkailuyritykselle – retket, aktiviteetit ja ryhmät | Respondo AI",
      "description": "Retket, aktiviteetit ja ryhmät. Kerro yrityksen vahvistamat retkikuvaukset, kausien ajankohdat, varusteohjeet ja peruutusehdot.",
      "tag": "MATKAILUYRITYKSET",
      "h1": "AI-chatbot matkailuyritykselle",
      "lead": "Respondo AI voi auttaa verkkosivujen asiakkaita yrityksesi omilla hyväksytyillä tiedoilla.",
      "introTitle": "Retket, aktiviteetit ja ryhmät",
      "intro": "Matkailija suunnittelee retkeä ja tarvitsee tietoa reitistä, kestosta, lähtöpaikasta, kielistä ja siitä, mitä hintaan sisältyy.",
      "features": [
        [
          "Yrityksen omat tiedot",
          "Kerro yrityksen vahvistamat retkikuvaukset, kausien ajankohdat, varusteohjeet ja peruutusehdot."
        ],
        [
          "Yhteydenotto valmiina yhteenvetona",
          "Kerää aktiviteetti, ryhmäkoko, toivottu päivämäärä ja asiointikieli. Tarjoa vahvistettua varauslinkkiä tai lähetä ryhmäpyyntö järjestäjälle."
        ],
        [
          "Esimerkki asiakaskeskustelusta",
          "Asiakas: Onko teillä englanninkielistä retkeä kuudelle? Botti: Tarkistan retkien kielivaihtoehdot. Mikä päivä sopisi ryhmälle?"
        ],
        [
          "Laskennallinen ajansäästö",
          "40 × (7 − 3) = 160 min/kk. Jos kuukaudessa on 40 tällaista yhteydenottoa tai kysymystä ja käsittely lyhenee 7 minuutista 3 minuuttiin, laskennallinen säästö on 160 minuuttia kuukaudessa. Oletus: työntekijä tarkistaa tarvittavat tiedot. Todellinen säästö riippuu vastausten laadusta ja käyttömäärästä."
        ],
        [
          "Rajaukset ja ihmisen rooli",
          "Älä lupaa säätä, esteettömyyttä, turvallisuutta tai vapaita paikkoja ilman järjestäjän vahvistusta."
        ]
      ],
      "faq": [
        [
          "Mihin asiakaskysymyksiin botti voi vastata?",
          "Kerro yrityksen vahvistamat retkikuvaukset, kausien ajankohdat, varusteohjeet ja peruutusehdot."
        ],
        [
          "Miten yhteydenotto käsitellään?",
          "Kerää aktiviteetti, ryhmäkoko, toivottu päivämäärä ja asiointikieli. Tarjoa vahvistettua varauslinkkiä tai lähetä ryhmäpyyntö järjestäjälle."
        ],
        [
          "Mitä botti ei saa tehdä?",
          "Älä lupaa säätä, esteettömyyttä, turvallisuutta tai vapaita paikkoja ilman järjestäjän vahvistusta."
        ]
      ],
      "closing": "Pyydä demo ja testaa keskustelua oman yrityksesi todellisilla asiakaskysymyksillä."
    },
    "sv": {
      "title": "AI-chatbot för turismföretag | Respondo AI",
      "description": "Utflykter, aktiviteter och grupper. Beskriv bekräftade turer, säsonger, utrustning och avbokningsvillkor.",
      "tag": "TURISMFÖRETAG",
      "h1": "AI-chatbot för turismföretag",
      "lead": "Respondo AI kan hjälpa webbplatsens kunder med företagets egna godkända uppgifter.",
      "introTitle": "Utflykter, aktiviteter och grupper",
      "intro": "Resenären behöver veta rutt, längd, mötesplats, språk och vad som ingår i priset.",
      "features": [
        [
          "Företagets egna uppgifter",
          "Beskriv bekräftade turer, säsonger, utrustning och avbokningsvillkor."
        ],
        [
          "Kontaktförfrågan med sammanfattning",
          "Samla aktivitet, gruppstorlek, datum och önskat språk. Länka till bokningen eller skicka gruppförfrågan."
        ],
        [
          "Exempel på kunddialog",
          "Kund: Har ni en engelskspråkig tur för sex personer? Bot: Jag kontrollerar språkalternativen. Vilket datum passar?"
        ],
        [
          "Beräknad tidsbesparing",
          "40 × (7 − 3) = 160 min/mån. Om 40 sådana frågor eller förfrågningar per månad tar 3 minuter istället för 7, blir den beräknade besparingen 160 minuter per månad. Antagande: personalen kontrollerar nödvändiga uppgifter. Det faktiska utfallet beror på svarskvalitet och användning."
        ],
        [
          "Begränsningar och personalens roll",
          "Lova inte väder, tillgänglighet, säkerhet eller lediga platser utan arrangörens bekräftelse."
        ]
      ],
      "faq": [
        [
          "Vilka frågor kan botten besvara?",
          "Beskriv bekräftade turer, säsonger, utrustning och avbokningsvillkor."
        ],
        [
          "Hur hanteras en kontaktförfrågan?",
          "Samla aktivitet, gruppstorlek, datum och önskat språk. Länka till bokningen eller skicka gruppförfrågan."
        ],
        [
          "Vad får botten inte göra?",
          "Lova inte väder, tillgänglighet, säkerhet eller lediga platser utan arrangörens bekräftelse."
        ]
      ],
      "closing": "Boka en demo och testa dialogen med företagets verkliga kundfrågor."
    },
    "en": {
      "title": "AI chatbot for tourism companies | Respondo AI",
      "description": "Tours, activities and groups. Explain confirmed tours, seasons, equipment instructions and cancellation terms.",
      "tag": "TOURISM COMPANIES",
      "h1": "AI chatbot for tourism companies",
      "lead": "Respondo AI can assist website visitors using your business’s approved information.",
      "introTitle": "Tours, activities and groups",
      "intro": "Travellers need route, duration, meeting point, language and what the price includes.",
      "features": [
        [
          "Approved company information",
          "Explain confirmed tours, seasons, equipment instructions and cancellation terms."
        ],
        [
          "A structured enquiry summary",
          "Capture activity, group size, date and preferred language. Link to booking or send a group request to the operator."
        ],
        [
          "Example customer conversation",
          "Customer: Do you have an English-language tour for six? Bot: I can check available language options. What date suits the group?"
        ],
        [
          "Illustrative time savings",
          "40 × (7 − 3) = 160 min/month. With 40 such enquiries or questions per month, reducing handling time from 7 to 3 minutes gives an illustrative saving of 160 minutes per month. Assumption: staff review the necessary information. Actual results depend on response quality and usage."
        ],
        [
          "Limits and human review",
          "Do not promise weather, accessibility, safety or availability without confirmation."
        ]
      ],
      "faq": [
        [
          "What can the chatbot answer?",
          "Explain confirmed tours, seasons, equipment instructions and cancellation terms."
        ],
        [
          "How is an enquiry handled?",
          "Capture activity, group size, date and preferred language. Link to booking or send a group request to the operator."
        ],
        [
          "What must the bot not do?",
          "Do not promise weather, accessibility, safety or availability without confirmation."
        ]
      ],
      "closing": "Request a demo and test the conversation against your real business questions."
    }
  },
  "/ravintola-chatbot": {
    "fi": {
      "title": "AI-chatbot ravintolalle – ruokalistat ja ryhmävaraukset | Respondo AI",
      "description": "Ruokalistat ja ryhmävaraukset. Linkitä julkaistuun ruokalistaan, kerro vahvistetut aukioloajat ja varausehdot. Ohjaa allergeenikysymykset henkilökunnalle, jos tieto on epävarmaa.",
      "tag": "RAVINTOLAT",
      "h1": "AI-chatbot ravintolalle",
      "lead": "Respondo AI voi auttaa verkkosivujen asiakkaita yrityksesi omilla hyväksytyillä tiedoilla.",
      "introTitle": "Ruokalistat ja ryhmävaraukset",
      "intro": "Ravintolaan tulee erityisesti ruuhka-aikoina kysymyksiä aukioloista, menusta, ryhmistä ja pöytävarauksista.",
      "features": [
        [
          "Yrityksen omat tiedot",
          "Linkitä julkaistuun ruokalistaan, kerro vahvistetut aukioloajat ja varausehdot. Ohjaa allergeenikysymykset henkilökunnalle, jos tieto on epävarmaa."
        ],
        [
          "Yhteydenotto valmiina yhteenvetona",
          "Kerää ryhmän koko, toivottu päivä, kellonaika ja yhteydenottotiedot. Vahvistuksen antaa ravintola tai ajantasainen varausjärjestelmä."
        ],
        [
          "Esimerkki asiakaskeskustelusta",
          "Asiakas: Saammeko pöydän kahdeksalle lauantaina? Botti: Mihin aikaan haluaisitte tulla? Lähetän varauspyynnön tai ohjaan varauspalveluun."
        ],
        [
          "Laskennallinen ajansäästö",
          "60 × (4 − 1) = 180 min/kk. Jos kuukaudessa on 60 tällaista yhteydenottoa tai kysymystä ja käsittely lyhenee 4 minuutista 1 minuuttiin, laskennallinen säästö on 180 minuuttia kuukaudessa. Oletus: työntekijä tarkistaa tarvittavat tiedot. Todellinen säästö riippuu vastausten laadusta ja käyttömäärästä."
        ],
        [
          "Rajaukset ja ihmisen rooli",
          "Älä vahvista varausta ilman saatavuustietoa tai takaa ruoan allergeenittomuutta."
        ]
      ],
      "faq": [
        [
          "Mihin asiakaskysymyksiin botti voi vastata?",
          "Linkitä julkaistuun ruokalistaan, kerro vahvistetut aukioloajat ja varausehdot. Ohjaa allergeenikysymykset henkilökunnalle, jos tieto on epävarmaa."
        ],
        [
          "Miten yhteydenotto käsitellään?",
          "Kerää ryhmän koko, toivottu päivä, kellonaika ja yhteydenottotiedot. Vahvistuksen antaa ravintola tai ajantasainen varausjärjestelmä."
        ],
        [
          "Mitä botti ei saa tehdä?",
          "Älä vahvista varausta ilman saatavuustietoa tai takaa ruoan allergeenittomuutta."
        ]
      ],
      "closing": "Pyydä demo ja testaa keskustelua oman yrityksesi todellisilla asiakaskysymyksillä."
    },
    "sv": {
      "title": "AI-chatbot för restauranger | Respondo AI",
      "description": "Menyer och gruppbokningar. Länka till publicerad meny och beskriv bekräftade tider och bokningsvillkor. Hänvisa osäkra allergenfrågor till personalen.",
      "tag": "RESTAURANGER",
      "h1": "AI-chatbot för restauranger",
      "lead": "Respondo AI kan hjälpa webbplatsens kunder med företagets egna godkända uppgifter.",
      "introTitle": "Menyer och gruppbokningar",
      "intro": "Under rusningstid frågar gäster om öppettider, menyer, grupper och bord.",
      "features": [
        [
          "Företagets egna uppgifter",
          "Länka till publicerad meny och beskriv bekräftade tider och bokningsvillkor. Hänvisa osäkra allergenfrågor till personalen."
        ],
        [
          "Kontaktförfrågan med sammanfattning",
          "Samla gruppstorlek, datum, tid och kontaktuppgifter. Restaurangen eller ett aktuellt bokningssystem bekräftar."
        ],
        [
          "Exempel på kunddialog",
          "Kund: Finns bord för åtta på lördag? Bot: Vilken tid önskar ni? Jag skickar en förfrågan eller länkar till bokningen."
        ],
        [
          "Beräknad tidsbesparing",
          "60 × (4 − 1) = 180 min/mån. Om 60 sådana frågor eller förfrågningar per månad tar 1 minuter istället för 4, blir den beräknade besparingen 180 minuter per månad. Antagande: personalen kontrollerar nödvändiga uppgifter. Det faktiska utfallet beror på svarskvalitet och användning."
        ],
        [
          "Begränsningar och personalens roll",
          "Bekräfta inte ett bord utan tillgänglighetsdata och garantera inte allergenfri mat."
        ]
      ],
      "faq": [
        [
          "Vilka frågor kan botten besvara?",
          "Länka till publicerad meny och beskriv bekräftade tider och bokningsvillkor. Hänvisa osäkra allergenfrågor till personalen."
        ],
        [
          "Hur hanteras en kontaktförfrågan?",
          "Samla gruppstorlek, datum, tid och kontaktuppgifter. Restaurangen eller ett aktuellt bokningssystem bekräftar."
        ],
        [
          "Vad får botten inte göra?",
          "Bekräfta inte ett bord utan tillgänglighetsdata och garantera inte allergenfri mat."
        ]
      ],
      "closing": "Boka en demo och testa dialogen med företagets verkliga kundfrågor."
    },
    "en": {
      "title": "AI chatbot for restaurants | Respondo AI",
      "description": "Menus and group bookings. Link to the published menu and explain confirmed opening hours and booking terms. Refer uncertain allergen questions to staff.",
      "tag": "RESTAURANTS",
      "h1": "AI chatbot for restaurants",
      "lead": "Respondo AI can assist website visitors using your business’s approved information.",
      "introTitle": "Menus and group bookings",
      "intro": "During busy service, guests ask about opening hours, menus, groups and tables.",
      "features": [
        [
          "Approved company information",
          "Link to the published menu and explain confirmed opening hours and booking terms. Refer uncertain allergen questions to staff."
        ],
        [
          "A structured enquiry summary",
          "Capture group size, date, time and contact details. Confirmation comes from the restaurant or a live booking system."
        ],
        [
          "Example customer conversation",
          "Customer: Can eight of us dine on Saturday? Bot: What time would you prefer? I can send an enquiry or link to booking."
        ],
        [
          "Illustrative time savings",
          "60 × (4 − 1) = 180 min/month. With 60 such enquiries or questions per month, reducing handling time from 4 to 1 minutes gives an illustrative saving of 180 minutes per month. Assumption: staff review the necessary information. Actual results depend on response quality and usage."
        ],
        [
          "Limits and human review",
          "Do not confirm tables without availability data or guarantee allergen-free food."
        ]
      ],
      "faq": [
        [
          "What can the chatbot answer?",
          "Link to the published menu and explain confirmed opening hours and booking terms. Refer uncertain allergen questions to staff."
        ],
        [
          "How is an enquiry handled?",
          "Capture group size, date, time and contact details. Confirmation comes from the restaurant or a live booking system."
        ],
        [
          "What must the bot not do?",
          "Do not confirm tables without availability data or guarantee allergen-free food."
        ]
      ],
      "closing": "Request a demo and test the conversation against your real business questions."
    }
  },
  "/kuntosali-chatbot": {
    "fi": {
      "title": "AI-chatbot kuntosalille – jäsenyydet ja tutustuminen | Respondo AI",
      "description": "Jäsenyydet ja tutustuminen. Kerro vahvistetut jäsenhinnat, sopimuskaudet, kulkutavat ja ryhmäliikunnan aikataulut. Linkitä ajantasaisiin ehtoihin.",
      "tag": "KUNTOSALIT",
      "h1": "AI-chatbot kuntosalille",
      "lead": "Respondo AI voi auttaa verkkosivujen asiakkaita yrityksesi omilla hyväksytyillä tiedoilla.",
      "introTitle": "Jäsenyydet ja tutustuminen",
      "intro": "Uusi asiakas haluaa verrata jäsenyyden ehtoja, kulkuaikoja, ryhmäliikuntaa ja kokeilumahdollisuuksia.",
      "features": [
        [
          "Yrityksen omat tiedot",
          "Kerro vahvistetut jäsenhinnat, sopimuskaudet, kulkutavat ja ryhmäliikunnan aikataulut. Linkitä ajantasaisiin ehtoihin."
        ],
        [
          "Yhteydenotto valmiina yhteenvetona",
          "Kerää kiinnostuksen kohde, toivottu tutustumisaika ja yhteydenottopyyntö. Työntekijä voi jatkaa jäsenyysneuvontaa."
        ],
        [
          "Esimerkki asiakaskeskustelusta",
          "Asiakas: Saako salia kokeilla ennen jäsenyyttä? Botti: Tarkistan salin tutustumisehdot. Haluatko tietoa kokeilusta vai jäsenhinnoista?"
        ],
        [
          "Laskennallinen ajansäästö",
          "40 × (5 − 2) = 120 min/kk. Jos kuukaudessa on 40 tällaista yhteydenottoa tai kysymystä ja käsittely lyhenee 5 minuutista 2 minuuttiin, laskennallinen säästö on 120 minuuttia kuukaudessa. Oletus: työntekijä tarkistaa tarvittavat tiedot. Todellinen säästö riippuu vastausten laadusta ja käyttömäärästä."
        ],
        [
          "Rajaukset ja ihmisen rooli",
          "Älä keksi kampanjoita, tee terveysarvioita tai lupaa kuntoilutuloksia."
        ]
      ],
      "faq": [
        [
          "Mihin asiakaskysymyksiin botti voi vastata?",
          "Kerro vahvistetut jäsenhinnat, sopimuskaudet, kulkutavat ja ryhmäliikunnan aikataulut. Linkitä ajantasaisiin ehtoihin."
        ],
        [
          "Miten yhteydenotto käsitellään?",
          "Kerää kiinnostuksen kohde, toivottu tutustumisaika ja yhteydenottopyyntö. Työntekijä voi jatkaa jäsenyysneuvontaa."
        ],
        [
          "Mitä botti ei saa tehdä?",
          "Älä keksi kampanjoita, tee terveysarvioita tai lupaa kuntoilutuloksia."
        ]
      ],
      "closing": "Pyydä demo ja testaa keskustelua oman yrityksesi todellisilla asiakaskysymyksillä."
    },
    "sv": {
      "title": "AI-chatbot för gym | Respondo AI",
      "description": "Medlemskap och provbesök. Beskriv bekräftade priser, avtalstider, tillträde och gruppträningsscheman. Länka till aktuella villkor.",
      "tag": "GYM",
      "h1": "AI-chatbot för gym",
      "lead": "Respondo AI kan hjälpa webbplatsens kunder med företagets egna godkända uppgifter.",
      "introTitle": "Medlemskap och provbesök",
      "intro": "Nya kunder jämför medlemsvillkor, tillträde, gruppträning och provbesök.",
      "features": [
        [
          "Företagets egna uppgifter",
          "Beskriv bekräftade priser, avtalstider, tillträde och gruppträningsscheman. Länka till aktuella villkor."
        ],
        [
          "Kontaktförfrågan med sammanfattning",
          "Samla intresse, önskat provbesök och kontaktförfrågan. Personal kan fortsätta medlemsrådgivningen."
        ],
        [
          "Exempel på kunddialog",
          "Kund: Får jag prova gymmet före medlemskap? Bot: Jag kontrollerar provvillkoren. Vill du veta om provbesök eller medlemspriser?"
        ],
        [
          "Beräknad tidsbesparing",
          "40 × (5 − 2) = 120 min/mån. Om 40 sådana frågor eller förfrågningar per månad tar 2 minuter istället för 5, blir den beräknade besparingen 120 minuter per månad. Antagande: personalen kontrollerar nödvändiga uppgifter. Det faktiska utfallet beror på svarskvalitet och användning."
        ],
        [
          "Begränsningar och personalens roll",
          "Hitta inte på kampanjer, gör inga hälsobedömningar och lova inga träningsresultat."
        ]
      ],
      "faq": [
        [
          "Vilka frågor kan botten besvara?",
          "Beskriv bekräftade priser, avtalstider, tillträde och gruppträningsscheman. Länka till aktuella villkor."
        ],
        [
          "Hur hanteras en kontaktförfrågan?",
          "Samla intresse, önskat provbesök och kontaktförfrågan. Personal kan fortsätta medlemsrådgivningen."
        ],
        [
          "Vad får botten inte göra?",
          "Hitta inte på kampanjer, gör inga hälsobedömningar och lova inga träningsresultat."
        ]
      ],
      "closing": "Boka en demo och testa dialogen med företagets verkliga kundfrågor."
    },
    "en": {
      "title": "AI chatbot for gyms | Respondo AI",
      "description": "Memberships and introductory visits. Explain confirmed membership prices, contract periods, access and class schedules. Link to current terms.",
      "tag": "GYMS",
      "h1": "AI chatbot for gyms",
      "lead": "Respondo AI can assist website visitors using your business’s approved information.",
      "introTitle": "Memberships and introductory visits",
      "intro": "New members compare terms, access hours, classes and trial visits.",
      "features": [
        [
          "Approved company information",
          "Explain confirmed membership prices, contract periods, access and class schedules. Link to current terms."
        ],
        [
          "A structured enquiry summary",
          "Capture areas of interest, preferred introductory visit and contact request. Staff can continue the membership discussion."
        ],
        [
          "Example customer conversation",
          "Customer: Can I try the gym before joining? Bot: I can check the trial terms. Would you like trial information or membership prices?"
        ],
        [
          "Illustrative time savings",
          "40 × (5 − 2) = 120 min/month. With 40 such enquiries or questions per month, reducing handling time from 5 to 2 minutes gives an illustrative saving of 120 minutes per month. Assumption: staff review the necessary information. Actual results depend on response quality and usage."
        ],
        [
          "Limits and human review",
          "Do not invent promotions, assess health or promise fitness results."
        ]
      ],
      "faq": [
        [
          "What can the chatbot answer?",
          "Explain confirmed membership prices, contract periods, access and class schedules. Link to current terms."
        ],
        [
          "How is an enquiry handled?",
          "Capture areas of interest, preferred introductory visit and contact request. Staff can continue the membership discussion."
        ],
        [
          "What must the bot not do?",
          "Do not invent promotions, assess health or promise fitness results."
        ]
      ],
      "closing": "Request a demo and test the conversation against your real business questions."
    }
  },
  "/tilitoimisto-chatbot": {
    "fi": {
      "title": "AI-chatbot tilitoimistolle – palveluiden kartoitus ja tarjouspyynnöt | Respondo AI",
      "description": "Palveluiden kartoitus ja tarjouspyynnöt. Kerro toimiston vahvistamat palvelukokonaisuudet, hinnoitteluperusteet ja yhteydenottotavat. Erottele julkaistut hinnat yksilöllisestä tarjouksesta.",
      "tag": "TILITOIMISTOT",
      "h1": "AI-chatbot tilitoimistolle",
      "lead": "Respondo AI voi auttaa verkkosivujen asiakkaita yrityksesi omilla hyväksytyillä tiedoilla.",
      "introTitle": "Palveluiden kartoitus ja tarjouspyynnöt",
      "intro": "Yrittäjä haluaa tietää, hoitaako tilitoimisto kirjanpidon, palkanlaskennan ja taloushallinnon järjestelmät sekä mitä palvelut maksavat.",
      "features": [
        [
          "Yrityksen omat tiedot",
          "Kerro toimiston vahvistamat palvelukokonaisuudet, hinnoitteluperusteet ja yhteydenottotavat. Erottele julkaistut hinnat yksilöllisestä tarjouksesta."
        ],
        [
          "Yhteydenotto valmiina yhteenvetona",
          "Kerää yritysmuoto, toimiala, suuntaa antava tositemäärä ja palkanlaskennan tarve. Älä kerää kirjanpitoaineistoa tai henkilötunnuksia yleisessä chatissa."
        ],
        [
          "Esimerkki asiakaskeskustelusta",
          "Asiakas: Tarvitsen kirjanpidon pienelle osakeyhtiölle. Botti: Onko yrityksellä palkansaajia ja millainen tositemäärä kuukaudessa on? Välitän tiedot asiantuntijalle."
        ],
        [
          "Laskennallinen ajansäästö",
          "25 × (12 − 5) = 175 min/kk. Jos kuukaudessa on 25 tällaista yhteydenottoa tai kysymystä ja käsittely lyhenee 12 minuutista 5 minuuttiin, laskennallinen säästö on 175 minuuttia kuukaudessa. Oletus: työntekijä tarkistaa tarvittavat tiedot. Todellinen säästö riippuu vastausten laadusta ja käyttömäärästä."
        ],
        [
          "Rajaukset ja ihmisen rooli",
          "Älä anna asiakkaan tilanteeseen sovellettua vero- tai kirjanpitoneuvontaa ilman asiantuntijaa."
        ]
      ],
      "faq": [
        [
          "Mihin asiakaskysymyksiin botti voi vastata?",
          "Kerro toimiston vahvistamat palvelukokonaisuudet, hinnoitteluperusteet ja yhteydenottotavat. Erottele julkaistut hinnat yksilöllisestä tarjouksesta."
        ],
        [
          "Miten yhteydenotto käsitellään?",
          "Kerää yritysmuoto, toimiala, suuntaa antava tositemäärä ja palkanlaskennan tarve. Älä kerää kirjanpitoaineistoa tai henkilötunnuksia yleisessä chatissa."
        ],
        [
          "Mitä botti ei saa tehdä?",
          "Älä anna asiakkaan tilanteeseen sovellettua vero- tai kirjanpitoneuvontaa ilman asiantuntijaa."
        ]
      ],
      "closing": "Pyydä demo ja testaa keskustelua oman yrityksesi todellisilla asiakaskysymyksillä."
    },
    "sv": {
      "title": "AI-chatbot för bokföringsbyråer | Respondo AI",
      "description": "Tjänstekartläggning och offerter. Beskriv godkända tjänstepaket, prisgrunder och kontaktvägar. Skilj publicerat pris från individuell offert.",
      "tag": "BOKFÖRINGSBYRÅER",
      "h1": "AI-chatbot för bokföringsbyråer",
      "lead": "Respondo AI kan hjälpa webbplatsens kunder med företagets egna godkända uppgifter.",
      "introTitle": "Tjänstekartläggning och offerter",
      "intro": "Företagaren behöver veta om byrån hanterar bokföring, löner och ekonomisystem samt hur priset sätts.",
      "features": [
        [
          "Företagets egna uppgifter",
          "Beskriv godkända tjänstepaket, prisgrunder och kontaktvägar. Skilj publicerat pris från individuell offert."
        ],
        [
          "Kontaktförfrågan med sammanfattning",
          "Samla bolagsform, bransch, ungefärligt antal verifikat och behov av löneservice. Begär inte bokföringsmaterial eller personnummer i offentlig chatt."
        ],
        [
          "Exempel på kunddialog",
          "Kund: Jag behöver bokföring för ett litet aktiebolag. Bot: Har bolaget anställda och ungefär hur många verifikat per månad? Jag skickar uppgifterna vidare."
        ],
        [
          "Beräknad tidsbesparing",
          "25 × (12 − 5) = 175 min/mån. Om 25 sådana frågor eller förfrågningar per månad tar 5 minuter istället för 12, blir den beräknade besparingen 175 minuter per månad. Antagande: personalen kontrollerar nödvändiga uppgifter. Det faktiska utfallet beror på svarskvalitet och användning."
        ],
        [
          "Begränsningar och personalens roll",
          "Ge inte individuell skatte- eller bokföringsrådgivning utan expertgranskning."
        ]
      ],
      "faq": [
        [
          "Vilka frågor kan botten besvara?",
          "Beskriv godkända tjänstepaket, prisgrunder och kontaktvägar. Skilj publicerat pris från individuell offert."
        ],
        [
          "Hur hanteras en kontaktförfrågan?",
          "Samla bolagsform, bransch, ungefärligt antal verifikat och behov av löneservice. Begär inte bokföringsmaterial eller personnummer i offentlig chatt."
        ],
        [
          "Vad får botten inte göra?",
          "Ge inte individuell skatte- eller bokföringsrådgivning utan expertgranskning."
        ]
      ],
      "closing": "Boka en demo och testa dialogen med företagets verkliga kundfrågor."
    },
    "en": {
      "title": "AI chatbot for accounting firms | Respondo AI",
      "description": "Service scoping and quote requests. Explain confirmed service packages, pricing criteria and contact channels. Separate published rates from individual quotations.",
      "tag": "ACCOUNTING FIRMS",
      "h1": "AI chatbot for accounting firms",
      "lead": "Respondo AI can assist website visitors using your business’s approved information.",
      "introTitle": "Service scoping and quote requests",
      "intro": "Business owners want to know whether a firm covers bookkeeping, payroll and finance systems, and how services are priced.",
      "features": [
        [
          "Approved company information",
          "Explain confirmed service packages, pricing criteria and contact channels. Separate published rates from individual quotations."
        ],
        [
          "A structured enquiry summary",
          "Capture company type, sector, approximate transaction volume and payroll needs. Do not collect accounting files or identity numbers in public chat."
        ],
        [
          "Example customer conversation",
          "Customer: I need bookkeeping for a small limited company. Bot: Does it employ staff, and approximately how many monthly transactions are there? I will pass this to a specialist."
        ],
        [
          "Illustrative time savings",
          "25 × (12 − 5) = 175 min/month. With 25 such enquiries or questions per month, reducing handling time from 12 to 5 minutes gives an illustrative saving of 175 minutes per month. Assumption: staff review the necessary information. Actual results depend on response quality and usage."
        ],
        [
          "Limits and human review",
          "Do not give personalised tax or accounting advice without professional review."
        ]
      ],
      "faq": [
        [
          "What can the chatbot answer?",
          "Explain confirmed service packages, pricing criteria and contact channels. Separate published rates from individual quotations."
        ],
        [
          "How is an enquiry handled?",
          "Capture company type, sector, approximate transaction volume and payroll needs. Do not collect accounting files or identity numbers in public chat."
        ],
        [
          "What must the bot not do?",
          "Do not give personalised tax or accounting advice without professional review."
        ]
      ],
      "closing": "Request a demo and test the conversation against your real business questions."
    }
  },
  "/lakitoimisto-chatbot": {
    "fi": {
      "title": "AI-chatbot lakitoimistolle – palvelualat ja yhteydenottokanavat | Respondo AI",
      "description": "Palvelualat ja yhteydenottokanavat. Kerro toimiston julkaisemat oikeudenalat, yleiset ajanvaraus- ja hinnoittelukäytännöt sekä viralliset yhteydenottotavat.",
      "tag": "LAKITOIMISTOT",
      "h1": "AI-chatbot lakitoimistolle",
      "lead": "Respondo AI voi auttaa verkkosivujen asiakkaita yrityksesi omilla hyväksytyillä tiedoilla.",
      "introTitle": "Palvelualat ja yhteydenottokanavat",
      "intro": "Asiakas etsii oikeaan oikeudenalaan perehtynyttä juristia ja haluaa tietää, miten ensimmäinen tapaaminen järjestetään.",
      "features": [
        [
          "Yrityksen omat tiedot",
          "Kerro toimiston julkaisemat oikeudenalat, yleiset ajanvaraus- ja hinnoittelukäytännöt sekä viralliset yhteydenottotavat."
        ],
        [
          "Yhteydenotto valmiina yhteenvetona",
          "Kerää vain yleinen palvelualue ja yhteydenottopyyntö. Ohjaa asian yksityiskohdat, asiakirjat ja vastapuolen tiedot toimiston turvalliseen kanavaan."
        ],
        [
          "Esimerkki asiakaskeskustelusta",
          "Asiakas: Autatteko työsopimusasioissa? Botti: Tarkistan toimiston palvelualat. Haluatko juristin yhteydenoton? Älä kirjoita luottamuksellisia tietoja tähän."
        ],
        [
          "Laskennallinen ajansäästö",
          "20 × (10 − 4) = 120 min/kk. Jos kuukaudessa on 20 tällaista yhteydenottoa tai kysymystä ja käsittely lyhenee 10 minuutista 4 minuuttiin, laskennallinen säästö on 120 minuuttia kuukaudessa. Oletus: työntekijä tarkistaa tarvittavat tiedot. Todellinen säästö riippuu vastausten laadusta ja käyttömäärästä."
        ],
        [
          "Rajaukset ja ihmisen rooli",
          "Botti ei anna oikeudellista arviota, tee esteellisyystarkastusta tai lupaa toimeksiannon vastaanottamista."
        ]
      ],
      "faq": [
        [
          "Mihin asiakaskysymyksiin botti voi vastata?",
          "Kerro toimiston julkaisemat oikeudenalat, yleiset ajanvaraus- ja hinnoittelukäytännöt sekä viralliset yhteydenottotavat."
        ],
        [
          "Miten yhteydenotto käsitellään?",
          "Kerää vain yleinen palvelualue ja yhteydenottopyyntö. Ohjaa asian yksityiskohdat, asiakirjat ja vastapuolen tiedot toimiston turvalliseen kanavaan."
        ],
        [
          "Mitä botti ei saa tehdä?",
          "Botti ei anna oikeudellista arviota, tee esteellisyystarkastusta tai lupaa toimeksiannon vastaanottamista."
        ]
      ],
      "closing": "Pyydä demo ja testaa keskustelua oman yrityksesi todellisilla asiakaskysymyksillä."
    },
    "sv": {
      "title": "AI-chatbot för advokatbyråer | Respondo AI",
      "description": "Rättsområden och kontaktvägar. Beskriv publicerade rättsområden, allmänna boknings- och prisprinciper och officiella kontaktvägar.",
      "tag": "ADVOKATBYRÅER",
      "h1": "AI-chatbot för advokatbyråer",
      "lead": "Respondo AI kan hjälpa webbplatsens kunder med företagets egna godkända uppgifter.",
      "introTitle": "Rättsområden och kontaktvägar",
      "intro": "Klienten söker jurist inom rätt område och vill veta hur ett första möte ordnas.",
      "features": [
        [
          "Företagets egna uppgifter",
          "Beskriv publicerade rättsområden, allmänna boknings- och prisprinciper och officiella kontaktvägar."
        ],
        [
          "Kontaktförfrågan med sammanfattning",
          "Samla endast allmänt tjänsteområde och kontaktförfrågan. Hänvisa detaljer, dokument och motpartsuppgifter till byråns säkra kanal."
        ],
        [
          "Exempel på kunddialog",
          "Kund: Hjälper ni med anställningsavtal? Bot: Jag kontrollerar rättsområdena. Vill du bli kontaktad av en jurist? Skriv inga konfidentiella uppgifter här."
        ],
        [
          "Beräknad tidsbesparing",
          "20 × (10 − 4) = 120 min/mån. Om 20 sådana frågor eller förfrågningar per månad tar 4 minuter istället för 10, blir den beräknade besparingen 120 minuter per månad. Antagande: personalen kontrollerar nödvändiga uppgifter. Det faktiska utfallet beror på svarskvalitet och användning."
        ],
        [
          "Begränsningar och personalens roll",
          "Botten ger ingen juridisk bedömning, jävsprövning eller garanti för att ett uppdrag tas emot."
        ]
      ],
      "faq": [
        [
          "Vilka frågor kan botten besvara?",
          "Beskriv publicerade rättsområden, allmänna boknings- och prisprinciper och officiella kontaktvägar."
        ],
        [
          "Hur hanteras en kontaktförfrågan?",
          "Samla endast allmänt tjänsteområde och kontaktförfrågan. Hänvisa detaljer, dokument och motpartsuppgifter till byråns säkra kanal."
        ],
        [
          "Vad får botten inte göra?",
          "Botten ger ingen juridisk bedömning, jävsprövning eller garanti för att ett uppdrag tas emot."
        ]
      ],
      "closing": "Boka en demo och testa dialogen med företagets verkliga kundfrågor."
    },
    "en": {
      "title": "AI chatbot for law firms | Respondo AI",
      "description": "Practice areas and contact channels. Explain published practice areas, general appointment and pricing policies and official contact methods.",
      "tag": "LAW FIRMS",
      "h1": "AI chatbot for law firms",
      "lead": "Respondo AI can assist website visitors using your business’s approved information.",
      "introTitle": "Practice areas and contact channels",
      "intro": "Prospective clients need to identify the right practice area and arrange an initial conversation.",
      "features": [
        [
          "Approved company information",
          "Explain published practice areas, general appointment and pricing policies and official contact methods."
        ],
        [
          "A structured enquiry summary",
          "Capture only a broad service category and contact request. Route details, documents and opposing-party information to the firm's secure channel."
        ],
        [
          "Example customer conversation",
          "Customer: Do you help with employment contracts? Bot: I can check the firm's practice areas. Would you like a solicitor to contact you? Please do not share confidential details here."
        ],
        [
          "Illustrative time savings",
          "20 × (10 − 4) = 120 min/month. With 20 such enquiries or questions per month, reducing handling time from 10 to 4 minutes gives an illustrative saving of 120 minutes per month. Assumption: staff review the necessary information. Actual results depend on response quality and usage."
        ],
        [
          "Limits and human review",
          "The bot does not provide legal analysis, conduct conflict checks or guarantee acceptance of a matter."
        ]
      ],
      "faq": [
        [
          "What can the chatbot answer?",
          "Explain published practice areas, general appointment and pricing policies and official contact methods."
        ],
        [
          "How is an enquiry handled?",
          "Capture only a broad service category and contact request. Route details, documents and opposing-party information to the firm's secure channel."
        ],
        [
          "What must the bot not do?",
          "The bot does not provide legal analysis, conduct conflict checks or guarantee acceptance of a matter."
        ]
      ],
      "closing": "Request a demo and test the conversation against your real business questions."
    }
  },
  "/terveyspalvelut-chatbot": {
    "fi": {
      "title": "AI-chatbot terveyspalveluille – vastaanoton käytännöt ja ajanvaraus | Respondo AI",
      "description": "Vastaanoton käytännöt ja ajanvaraus. Kerro julkiset vastaanottoajat, osoitteet, palvelut, julkaistu hinnasto ja viralliset ajanvarauslinkit.",
      "tag": "TERVEYSPALVELUT",
      "h1": "AI-chatbot terveyspalveluille",
      "lead": "Respondo AI voi auttaa verkkosivujen asiakkaita yrityksesi omilla hyväksytyillä tiedoilla.",
      "introTitle": "Vastaanoton käytännöt ja ajanvaraus",
      "intro": "Potilas haluaa löytää oikean vastaanoton, yhteystiedon tai ajanvarauskanavan ilman, että henkilöstön täytyy vastata samoihin käytännön kysymyksiin.",
      "features": [
        [
          "Yrityksen omat tiedot",
          "Kerro julkiset vastaanottoajat, osoitteet, palvelut, julkaistu hinnasto ja viralliset ajanvarauslinkit."
        ],
        [
          "Yhteydenotto valmiina yhteenvetona",
          "Ohjaa ajanvaraukset palveluntarjoajan hyväksyttyyn järjestelmään. Älä pyydä oireita, potilastietoja, henkilötunnusta tai terveydentilaa yleisessä verkkosivuchatissa."
        ],
        [
          "Esimerkki asiakaskeskustelusta",
          "Asiakas: Missä vastaanotto sijaitsee? Botti: Tarkistan toimipisteiden julkiset osoitteet. Haluatko myös ajanvarauslinkin?"
        ],
        [
          "Laskennallinen ajansäästö",
          "50 × (4 − 1) = 150 min/kk. Jos kuukaudessa on 50 tällaista yhteydenottoa tai kysymystä ja käsittely lyhenee 4 minuutista 1 minuuttiin, laskennallinen säästö on 150 minuuttia kuukaudessa. Oletus: työntekijä tarkistaa tarvittavat tiedot. Todellinen säästö riippuu vastausten laadusta ja käyttömäärästä."
        ],
        [
          "Rajaukset ja ihmisen rooli",
          "Ei diagnooseja, hoitosuosituksia, kiireellisyysarvioita tai potilastietojen käsittelyä. Kiireellisissä tilanteissa ohjaa asianmukaiseen terveyspalveluun."
        ]
      ],
      "faq": [
        [
          "Mihin asiakaskysymyksiin botti voi vastata?",
          "Kerro julkiset vastaanottoajat, osoitteet, palvelut, julkaistu hinnasto ja viralliset ajanvarauslinkit."
        ],
        [
          "Miten yhteydenotto käsitellään?",
          "Ohjaa ajanvaraukset palveluntarjoajan hyväksyttyyn järjestelmään. Älä pyydä oireita, potilastietoja, henkilötunnusta tai terveydentilaa yleisessä verkkosivuchatissa."
        ],
        [
          "Mitä botti ei saa tehdä?",
          "Ei diagnooseja, hoitosuosituksia, kiireellisyysarvioita tai potilastietojen käsittelyä. Kiireellisissä tilanteissa ohjaa asianmukaiseen terveyspalveluun."
        ]
      ],
      "closing": "Pyydä demo ja testaa keskustelua oman yrityksesi todellisilla asiakaskysymyksillä."
    },
    "sv": {
      "title": "AI-chatbot för hälsovårdstjänster | Respondo AI",
      "description": "Mottagning och bokning. Beskriv offentliga öppettider, adresser, tjänster, prislistor och officiella bokningslänkar.",
      "tag": "HÄLSOVÅRDSTJÄNSTER",
      "h1": "AI-chatbot för hälsovårdstjänster",
      "lead": "Respondo AI kan hjälpa webbplatsens kunder med företagets egna godkända uppgifter.",
      "introTitle": "Mottagning och bokning",
      "intro": "Patienter söker rätt mottagning, kontaktuppgifter eller bokningsväg utan upprepade rutinfrågor till personalen.",
      "features": [
        [
          "Företagets egna uppgifter",
          "Beskriv offentliga öppettider, adresser, tjänster, prislistor och officiella bokningslänkar."
        ],
        [
          "Kontaktförfrågan med sammanfattning",
          "Hänvisa bokningar till vårdgivarens godkända system. Begär inte symtom, patientuppgifter, personnummer eller hälsotillstånd i offentlig webbchatt."
        ],
        [
          "Exempel på kunddialog",
          "Kund: Var ligger mottagningen? Bot: Jag kontrollerar de offentliga adresserna. Vill du också ha bokningslänken?"
        ],
        [
          "Beräknad tidsbesparing",
          "50 × (4 − 1) = 150 min/mån. Om 50 sådana frågor eller förfrågningar per månad tar 1 minuter istället för 4, blir den beräknade besparingen 150 minuter per månad. Antagande: personalen kontrollerar nödvändiga uppgifter. Det faktiska utfallet beror på svarskvalitet och användning."
        ],
        [
          "Begränsningar och personalens roll",
          "Inga diagnoser, behandlingsråd, brådskebedömningar eller patientuppgifter. Hänvisa brådskande ärenden till rätt vårdtjänst."
        ]
      ],
      "faq": [
        [
          "Vilka frågor kan botten besvara?",
          "Beskriv offentliga öppettider, adresser, tjänster, prislistor och officiella bokningslänkar."
        ],
        [
          "Hur hanteras en kontaktförfrågan?",
          "Hänvisa bokningar till vårdgivarens godkända system. Begär inte symtom, patientuppgifter, personnummer eller hälsotillstånd i offentlig webbchatt."
        ],
        [
          "Vad får botten inte göra?",
          "Inga diagnoser, behandlingsråd, brådskebedömningar eller patientuppgifter. Hänvisa brådskande ärenden till rätt vårdtjänst."
        ]
      ],
      "closing": "Boka en demo och testa dialogen med företagets verkliga kundfrågor."
    },
    "en": {
      "title": "AI chatbot for healthcare services | Respondo AI",
      "description": "Clinic logistics and booking. Explain public opening hours, addresses, services, published fees and official booking links.",
      "tag": "HEALTHCARE SERVICES",
      "h1": "AI chatbot for healthcare services",
      "lead": "Respondo AI can assist website visitors using your business’s approved information.",
      "introTitle": "Clinic logistics and booking",
      "intro": "Patients need the right location, contact information or booking channel without staff repeating administrative answers.",
      "features": [
        [
          "Approved company information",
          "Explain public opening hours, addresses, services, published fees and official booking links."
        ],
        [
          "A structured enquiry summary",
          "Route appointments to the provider’s approved system. Do not solicit symptoms, patient information, identity numbers or health status in public website chat."
        ],
        [
          "Example customer conversation",
          "Customer: Where is the clinic? Bot: I can check public location addresses. Would you also like the booking link?"
        ],
        [
          "Illustrative time savings",
          "50 × (4 − 1) = 150 min/month. With 50 such enquiries or questions per month, reducing handling time from 4 to 1 minutes gives an illustrative saving of 150 minutes per month. Assumption: staff review the necessary information. Actual results depend on response quality and usage."
        ],
        [
          "Limits and human review",
          "No diagnosis, treatment recommendations, urgency assessments or patient-data handling. Direct urgent matters to appropriate healthcare services."
        ]
      ],
      "faq": [
        [
          "What can the chatbot answer?",
          "Explain public opening hours, addresses, services, published fees and official booking links."
        ],
        [
          "How is an enquiry handled?",
          "Route appointments to the provider’s approved system. Do not solicit symptoms, patient information, identity numbers or health status in public website chat."
        ],
        [
          "What must the bot not do?",
          "No diagnosis, treatment recommendations, urgency assessments or patient-data handling. Direct urgent matters to appropriate healthcare services."
        ]
      ],
      "closing": "Request a demo and test the conversation against your real business questions."
    }
  },
  "/palveluyritys-chatbot": {
    "fi": {
      "title": "AI-chatbot palveluyritykselle – palveluiden esittely ja tarjouspyynnöt | Respondo AI",
      "description": "Palveluiden esittely ja tarjouspyynnöt. Kokoa hyväksytyt palvelukuvaukset, palvelualue, hinnastoperusteet ja aukioloajat. Vastaa vain vahvistettuihin tietoihin.",
      "tag": "PALVELUYRITYKSET",
      "h1": "AI-chatbot palveluyritykselle",
      "lead": "Respondo AI voi auttaa verkkosivujen asiakkaita yrityksesi omilla hyväksytyillä tiedoilla.",
      "introTitle": "Palveluiden esittely ja tarjouspyynnöt",
      "intro": "Pieni palveluyritys saa usein samat kysymykset eri kanavista: mitä palvelu sisältää, missä yritys toimii ja miten hinta määräytyy.",
      "features": [
        [
          "Yrityksen omat tiedot",
          "Kokoa hyväksytyt palvelukuvaukset, palvelualue, hinnastoperusteet ja aukioloajat. Vastaa vain vahvistettuihin tietoihin."
        ],
        [
          "Yhteydenotto valmiina yhteenvetona",
          "Kerää palvelun tyyppi, kohteen sijainti, alustava työn laajuus ja toivottu ajankohta. Välitä yhteenveto työntekijälle tarjousta varten."
        ],
        [
          "Esimerkki asiakaskeskustelusta",
          "Asiakas: Paljonko tämä palvelu maksaa? Botti: Tarvitsen ensin tiedon palvelun tyypistä ja kohteen laajuudesta. Välitän tiedot tarvittaessa tarjouslaskijalle."
        ],
        [
          "Laskennallinen ajansäästö",
          "30 × (8 − 3) = 150 min/kk. Jos kuukaudessa on 30 tällaista yhteydenottoa tai kysymystä ja käsittely lyhenee 8 minuutista 3 minuuttiin, laskennallinen säästö on 150 minuuttia kuukaudessa. Oletus: työntekijä tarkistaa tarvittavat tiedot. Todellinen säästö riippuu vastausten laadusta ja käyttömäärästä."
        ],
        [
          "Rajaukset ja ihmisen rooli",
          "Älä keksi puuttuvaa hintaa, toimitusaikaa tai palvelualuetta."
        ]
      ],
      "faq": [
        [
          "Mihin asiakaskysymyksiin botti voi vastata?",
          "Kokoa hyväksytyt palvelukuvaukset, palvelualue, hinnastoperusteet ja aukioloajat. Vastaa vain vahvistettuihin tietoihin."
        ],
        [
          "Miten yhteydenotto käsitellään?",
          "Kerää palvelun tyyppi, kohteen sijainti, alustava työn laajuus ja toivottu ajankohta. Välitä yhteenveto työntekijälle tarjousta varten."
        ],
        [
          "Mitä botti ei saa tehdä?",
          "Älä keksi puuttuvaa hintaa, toimitusaikaa tai palvelualuetta."
        ]
      ],
      "closing": "Pyydä demo ja testaa keskustelua oman yrityksesi todellisilla asiakaskysymyksillä."
    },
    "sv": {
      "title": "AI-chatbot för tjänsteföretag | Respondo AI",
      "description": "Tjänster och offertförfrågningar. Samla godkända tjänstebeskrivningar, områden, prisgrunder och öppettider. Svara endast utifrån bekräftade uppgifter.",
      "tag": "TJÄNSTEFÖRETAG",
      "h1": "AI-chatbot för tjänsteföretag",
      "lead": "Respondo AI kan hjälpa webbplatsens kunder med företagets egna godkända uppgifter.",
      "introTitle": "Tjänster och offertförfrågningar",
      "intro": "Små tjänsteföretag får återkommande frågor i olika kanaler: vad ingår, var arbetar ni och hur bestäms priset?",
      "features": [
        [
          "Företagets egna uppgifter",
          "Samla godkända tjänstebeskrivningar, områden, prisgrunder och öppettider. Svara endast utifrån bekräftade uppgifter."
        ],
        [
          "Kontaktförfrågan med sammanfattning",
          "Samla tjänstetyp, plats, preliminär omfattning och önskad tid. Skicka sammanfattningen till personalen för offert."
        ],
        [
          "Exempel på kunddialog",
          "Kund: Vad kostar tjänsten? Bot: Först behöver jag veta vilken tjänst och ungefärlig omfattning. Jag skickar uppgifterna vidare vid behov."
        ],
        [
          "Beräknad tidsbesparing",
          "30 × (8 − 3) = 150 min/mån. Om 30 sådana frågor eller förfrågningar per månad tar 3 minuter istället för 8, blir den beräknade besparingen 150 minuter per månad. Antagande: personalen kontrollerar nödvändiga uppgifter. Det faktiska utfallet beror på svarskvalitet och användning."
        ],
        [
          "Begränsningar och personalens roll",
          "Hitta inte på saknade priser, leveranstider eller serviceområden."
        ]
      ],
      "faq": [
        [
          "Vilka frågor kan botten besvara?",
          "Samla godkända tjänstebeskrivningar, områden, prisgrunder och öppettider. Svara endast utifrån bekräftade uppgifter."
        ],
        [
          "Hur hanteras en kontaktförfrågan?",
          "Samla tjänstetyp, plats, preliminär omfattning och önskad tid. Skicka sammanfattningen till personalen för offert."
        ],
        [
          "Vad får botten inte göra?",
          "Hitta inte på saknade priser, leveranstider eller serviceområden."
        ]
      ],
      "closing": "Boka en demo och testa dialogen med företagets verkliga kundfrågor."
    },
    "en": {
      "title": "AI chatbot for service businesses | Respondo AI",
      "description": "Service information and quotes. Collect approved descriptions, service areas, pricing criteria and opening hours. Answer only from confirmed information.",
      "tag": "SERVICE BUSINESSES",
      "h1": "AI chatbot for service businesses",
      "lead": "Respondo AI can assist website visitors using your business’s approved information.",
      "introTitle": "Service information and quotes",
      "intro": "Small service businesses repeatedly answer what is included, where they operate and how the price is determined.",
      "features": [
        [
          "Approved company information",
          "Collect approved descriptions, service areas, pricing criteria and opening hours. Answer only from confirmed information."
        ],
        [
          "A structured enquiry summary",
          "Capture service type, location, approximate scope and target date. Pass a structured summary to staff for quotation."
        ],
        [
          "Example customer conversation",
          "Customer: How much does this service cost? Bot: First I need to know the service and approximate scope. I can pass those details to your team."
        ],
        [
          "Illustrative time savings",
          "30 × (8 − 3) = 150 min/month. With 30 such enquiries or questions per month, reducing handling time from 8 to 3 minutes gives an illustrative saving of 150 minutes per month. Assumption: staff review the necessary information. Actual results depend on response quality and usage."
        ],
        [
          "Limits and human review",
          "Do not invent missing prices, delivery dates or service areas."
        ]
      ],
      "faq": [
        [
          "What can the chatbot answer?",
          "Collect approved descriptions, service areas, pricing criteria and opening hours. Answer only from confirmed information."
        ],
        [
          "How is an enquiry handled?",
          "Capture service type, location, approximate scope and target date. Pass a structured summary to staff for quotation."
        ],
        [
          "What must the bot not do?",
          "Do not invent missing prices, delivery dates or service areas."
        ]
      ],
      "closing": "Request a demo and test the conversation against your real business questions."
    }
  }
});
const h = value => String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const language = lang => ['fi','sv','en'].includes(lang) ? lang : 'fi';
const url = (path,lang) => path + (lang === 'en' ? '' : '?lang=' + lang);

export function verticalMetaForPath(path) {
  const item = pages[path];
  if (!item) return null;
  return Object.fromEntries(['fi','sv','en'].map(lang => [lang,[item[lang].title,item[lang].description]]));
}

export function verticalLandingMarkup(path, lang='fi') {
  const item = pages[path];
  if (!item) return '';
  const L=language(lang);
  const p=item[L];
  const demoUrl='/yhteystiedot?intent=demo&lang='+L;
  const trialUrl='/tilaus?plan=respondo_monthly&lang='+L;
  const closingCta={fi:['Pyydä yrityksellesi demo','Kokeile 7 päivää maksutta'],sv:['Boka en demo för ditt företag','Prova gratis i 7 dagar'],en:['Request a demo for your business','Try free for 7 days']}[L];

  const card=p.features.map(([title,body]) => '<article><h3>'+h(title)+'</h3><p>'+h(body)+'</p></article>').join('');
  const faq=p.faq.map(([question,answer]) => '<details class="vertical-faq-item"><summary>'+h(question)+'</summary><p>'+h(answer)+'</p></details>').join('');
  const t={
    fi:{demo:'Pyydä demo',prices:'Tutustu hintoihin',faq:'Usein kysyttyä',more:'Muut toimialat',note:'Botti käyttää yrityksen hyväksymiä tietoja. Se ei saa luvata vahvistamattomia hintoja tai aikoja.'},
    sv:{demo:'Boka demo',prices:'Se priser',faq:'Vanliga frågor',more:'Andra branscher',note:'Botten använder företagets godkända information och ska inte lova obekräftade priser eller tider.'},
    en:{demo:'Book a demo',prices:'View pricing',faq:'Frequently asked questions',more:'Other industries',note:'The chatbot uses company-approved information and should not promise unverified prices or appointment times.'}
  }[L];
  return '<main class="vertical-landing">'+
    '<section class="seo-landing-hero"><div class="container seo-landing-hero-inner"><div class="section-kicker">'+h(p.tag)+'</div><h1>'+h(p.h1)+'</h1><p>'+h(p.lead)+'</p><div class="seo-landing-actions"><a class="btn ink" href="'+('/yhteystiedot?intent=demo&lang='+L)+'">'+h(t.demo)+'</a><a class="btn ghost" href="'+url('/hinnat',L)+'">'+h(t.prices)+'</a></div></div></section>'+
    '<section class="section seo-landing-copy"><div class="container"><div class="seo-landing-intro"><h2>'+h(p.introTitle)+'</h2><p>'+h(p.intro)+'</p></div><div class="seo-landing-grid">'+card+'</div></div></section>'+
    '<section class="section"><div class="container vertical-faq-wrap"><h2>'+h(t.faq)+'</h2><div class="vertical-faq-list">'+faq+'</div></div></section>'+
    '<section class="section seo-landing-closing"><div class="container"><div class="seo-landing-closing-card"><h2>'+h(p.h1)+'</h2><p>'+h(p.closing)+'</p><p class="vertical-landing-note">'+h(t.note)+'</p><div class="seo-landing-actions"><a class="btn ink" href="'+h(demoUrl)+'">'+h(closingCta[0])+'</a><a class="btn ghost" href="'+h(trialUrl)+'">'+h(closingCta[1])+'</a></div><a class="vertical-back-link" href="'+url('/kenelle-sopii',L)+'">'+h(t.more)+' →</a></div></div></section></main>';
}
