export const FEATURE_HIGHLIGHTS = [
  ['Oppii yrityksen verkkosivuilta ja muodostaa tietopohjan.','Lär sig från företagets webbplats och bygger en kunskapsbas.','Learns from the company website and builds a knowledge base.'],
  ['Ymmärtää vapaasti muotoiltuja kysymyksiä.','Förstår fritt formulerade frågor.','Understands freely worded questions.'],
  ['Vastaa yrityksen omilla tiedoilla.','Svarar med företagets egna uppgifter.','Answers using the company’s own information.'],
  ['Toimii suomeksi, ruotsiksi ja englanniksi.','Fungerar på finska, svenska och engelska.','Works in Finnish, Swedish and English.'],
  ['Vastaa asiakkaan kielellä, vaikka tietopohja olisi suomeksi.','Svarar på kundens språk även om kunskapsbasen är på finska.','Answers in the customer’s language even when the knowledge base is in Finnish.'],
  ['Muistaa keskustelun kontekstia ja ymmärtää jatkokysymyksiä.','Kommer ihåg samtalskontexten och förstår följdfrågor.','Remembers conversation context and understands follow-up questions.'],
  ['Ohjaa ihmiselle, jos vastausta ei löydy.','Hänvisar till en människa om svaret inte hittas.','Hands the conversation to a person when an answer cannot be found.'],
  ['Kerää asiakkaan yhteystiedot jatkoyhteydenottoa varten.','Samlar kundens kontaktuppgifter för fortsatt kontakt.','Collects customer contact details for follow-up.'],
  ['Ohjaa tarvittaessa ajanvaraukseen tai tarjouspyyntöön.','Hänvisar vid behov till bokning eller offertförfrågan.','Directs customers to booking or a quote request when needed.'],
  ['Yritys hallitsee itse botin tietoja, asetuksia ja ulkoasua.','Företaget hanterar själv botens information, inställningar och utseende.','The company controls the bot’s information, settings and appearance.']
];
export const FEATURE_GROUPS = [
  {
    key: 'chat',
    title: ['Chat & asiakaspalvelu','Chatt & kundservice','Chat & customer service'],
    intro: ['Kaikki asiakkaan ja botin väliseen keskusteluun liittyvät perustoiminnot.','Alla grundfunktioner för konversationen mellan kunden och botten.','Core features for conversations between the customer and the bot.'],
    items: [
      ['Verkkosivulle upotettava chat-botti','Chattbot som bäddas in på webbplatsen','Embeddable website chat bot'],
      ['Mobiiliin mukautuva chat-näkymä','Mobilanpassad chattvy','Mobile-responsive chat view'],
      ['Vapaamuotoiset asiakaskysymykset','Fria kundfrågor','Free-form customer questions'],
      ['Yrityksen muokattava tervetuloviesti','Redigerbart välkomstmeddelande','Customizable welcome message'],
      ['Yrityksen itse nimeämä botti','Företaget kan namnge botten','Custom bot name'],
      ['Valmiit robotti-avatarit','Färdiga robotavatarer','Preset robot avatars'],
      ['Oman botin kuvan lataaminen','Ladda upp en egen botbild','Upload a custom bot image'],
      ['Botin värin valinta ja tallennus','Välj och spara bottens färg','Choose and save the bot’s accent color'],
      ['Suomenkielinen asiakaspalvelu','Kundservice på finska','Finnish customer service'],
      ['Ruotsinkielinen asiakaspalvelu','Kundservice på svenska','Swedish customer service'],
      ['Englanninkielinen asiakaspalvelu','Kundservice på engelska','English customer service'],
      ['Aiemman keskusteluhistorian hyödyntäminen','Använder tidigare konversationshistorik','Uses previous conversation history']
    ]
  },
  {
    key: 'knowledge',
    title: ['Ymmärrys & tietopohja','Förståelse & kunskapsbas','Understanding & knowledge base'],
    intro: ['Miten Respondo ymmärtää kysymyksen, löytää oikean tiedon ja estää arvailun.','Hur Respondo förstår frågan, hittar rätt information och undviker gissningar.','How Respondo understands questions, retrieves the right information and avoids guessing.'],
    items: [
      ['Kysymyksen tarkoituksen tunnistaminen','Identifiering av frågans avsikt','Question intent detection'],
      ['Palvelukysymysten lyhenteiden tunnistus (esim. WC-asennus)','Känner igen förkortningar i servicefrågor (t.ex. WC-installation)','Recognizes abbreviations in service questions (e.g. WC installation)'],
      ['Vain hyväksyttyjen tietojen käyttäminen vastauksissa','Endast godkända uppgifter används i svar','Approved-only answer grounding'],
      ['Automaattinen handoff, jos varmaa vastausta ei löydy','Automatisk handoff när säkert svar saknas','Automatic handoff when confidence is insufficient'],
      ['Yrityksen hintatietojen käyttäminen','Användning av företagets prisuppgifter','Uses company pricing data'],
      ['Aukioloaikojen käyttäminen','Användning av öppettider','Uses opening hours'],
      ['Palvelutietojen käyttäminen','Användning av tjänsteuppgifter','Uses service information'],
      ['Puhelinnumeron käyttäminen vastauksissa','Användning av telefonnummer i svar','Uses phone number in answers'],
      ['Sähköpostin käyttäminen vastauksissa','Användning av e-post i svar','Uses email in answers'],
      ['Osoitteen ja verkkosivun käyttäminen vastauksissa','Användning av adress och webbplats i svar','Uses address and website in answers'],
      ['Omien kysymys–vastaus-tietojen hyödyntäminen','Användning av egna frågor och svar','Uses custom question-and-answer knowledge']
    ]
  },
  {
    key: 'setup',
    title: ['Yrityksen tiedot & mukautus','Företagsuppgifter & anpassning','Business data & customization'],
    intro: ['Yritys määrittää itse sen tiedon ja tyylin, jolla botti palvelee asiakkaita.','Företaget bestämmer själv vilken information och stil botten använder.','The business controls the information and style the bot uses.'],
    items: [
      ['Hintatietojen muokkaaminen','Redigera prisuppgifter','Edit pricing information'],
      ['Aukioloaikojen muokkaaminen','Redigera öppettider','Edit opening hours'],
      ['Puhelinnumeron määrittäminen','Ange telefonnummer','Set phone number'],
      ['Sähköpostiosoitteen määrittäminen','Ange e-postadress','Set email address'],
      ['Yrityksen verkkosivun määrittäminen','Ange företagets webbplats','Set business website'],
      ['Tarjouspyyntölinkin määrittäminen','Ange länk för offertförfrågan','Set quote-request URL'],
      ['Ajanvarauslinkin määrittäminen','Ange bokningslänk','Set booking URL'],
      ['Omien kysymys–vastausparien lisääminen','Lägg till egna frågor och svar','Add custom Q&A entries'],
      ['Tietojen hyväksyntä- ja varmennustiedot','Godkännande- och verifieringsuppgifter','Approval and verification metadata']
    ]
  },
  {
    key: 'handoff',
    title: ['Handoff & liidit','Handoff & leads','Handoff & leads'],
    intro: ['Kun botti ei saa vastata varmasti, asiakas voidaan siirtää hallitusti ihmiselle.','När botten inte kan svara säkert kan kunden överföras kontrollerat till en människa.','When the bot cannot answer reliably, the customer can be handed over to a person.'],
    items: [
      ['Epävarman vastauksen tunnistaminen','Identifiering av osäkra svar','Detects uncertain answers'],
      ['Yhteystietolomakkeen automaattinen näyttäminen','Automatisk visning av kontaktformulär','Automatically shows contact form'],
      ['Sähköpostiosoitteen kerääminen','Insamling av e-postadress','Collects email address'],
      ['Puhelinnumeron kerääminen','Insamling av telefonnummer','Collects phone number'],
      ['Yhteydenoton tallentaminen liidiksi','Sparar kontaktförfrågan som lead','Stores contact request as a lead'],
      ['Liidien ja kiireellisten asiakaspyyntöjen näyttäminen hallintapaneelissa','Visar leads och uttryckligen brådskande kundförfrågningar i kontrollpanelen','Shows leads and explicitly urgent customer requests in the dashboard'],
      ['Puuttuvien vastausten listaaminen yritykselle','Listar saknade svar för företaget','Lists unanswered questions for the business'],
      ['Puuttuneen vastauksen muuttaminen tietopohjan vastaukseksi','Gör ett saknat svar till kunskapsbassvar','Turns a missing answer into a knowledge-base answer']
    ]
  },
  {
    key: 'quotes',
    title: ['Tarjouspyynnöt','Offertförfrågningar','Quote requests'],
    intro: ['Botti kerää asiakkaan tiedot tarjouspyyntöön, jonka yritys tarkistaa ja hinnoittelee.','Botten samlar kunduppgifter för en offertförfrågan som företaget granskar och prissätter.','The bot collects details for a quote request that the business reviews and prices.'],
    items: [
      ['Tarjousaikeen tunnistaminen ja tarjouslomakkeen avaaminen','Identifierar offertavsikt och öppnar offertformulär','Detects quote intent and opens quote form'],
      ['Tarjouksen lisätietojen syöttäminen','Ange tilläggsinformation för offert','Additional quote details'],
      ['Yhteystietojen kerääminen tarjouksen yhteydessä','Samlar kontaktuppgifter med offerten','Collects contact information with quote'],
      ['Tarjouspyynnön tallennus ja turvallinen seurantalinkki','Sparar offertförfrågan med säker uppföljningslänk','Stores quote request with a secure status-tracking link'],
      ['Tarjouspyynnön muuttaminen samalla liidiksi','Skapar samtidigt ett lead från offerten','Creates a lead from the quote'],
    ]
  },
  {
    key: 'booking',
    title: ['Ajanvaraus & Respondo Calendar','Bokning & Respondo Calendar','Bookings & Respondo Calendar'],
    intro: ['Respondo käsittelee ajanvarauspyynnöt ja vapaat ajat omassa järjestelmässään. Ulkoisia kalentereita ei luvata ilman erikseen vahvistettua yhteyttä.','Respondo hanterar bokningsförfrågningar och lediga tider i sitt eget system. Externa kalendrar utlovas inte utan en verifierad anslutning.','Respondo handles appointment requests and available slots in its own system. External calendar sync is not promised without a separately verified connection.'],
    items: [
      ['Ajanvarausaikeen tunnistaminen','Identifiering av bokningsavsikt','Booking-intent detection'],
      ['Ajanvarauslomakkeen näyttäminen chatissa','Visar bokningsformulär i chatten','Shows booking form in chat'],
      ['Vapaiden aikojen hakeminen','Hämtar lediga tider','Fetches available time slots'],
      ['Alustavan aikatoiveen valitseminen chatissa','Väljer önskad preliminär tid i chatten','Selects a tentative appointment time in chat'],
      ['Ajan tilan tarkistus ennen varausta','Kontrollerar tidens status före bokning','Checks slot status before booking'],
      ['Jo varatun ajan uudelleenvarauksen esto','Förhindrar dubbelbokning av redan bokad tid','Prevents booking an already-booked slot'],
      ['Menneeseen aikaan varaamisen esto','Förhindrar bokning av förfluten tid','Prevents booking past times'],
      ['Tietokantatason lukitus päällekkäisten varausten estämiseksi','Databaslås för att förhindra dubbelbokningar','Database locking to prevent race-condition double bookings'],
      ['Varauspyynnön vastaanottokuittaus – varaus vahvistetaan erikseen','Kvittens på bokningsförfrågan – bokning bekräftas separat','Booking request receipt – booking confirmed separately'],
      ['Varauksen tallentaminen toimintopyynnöksi','Sparar bokningen som åtgärdsbegäran','Stores booking as an action request'],
      ['Varauksen yhteydessä liidin luominen','Skapar lead i samband med bokning','Creates a lead with booking'],
    ]
  },
  {
    key: 'live',
    title: ['Live-asiakaspalvelu & työntekijät','Livekundservice & personal','Human takeover & support staff'],
    intro: ['Keskustelu voidaan siirtää yrityksen työntekijälle, jolla on oma kirjautuminen ja saatavuustila.','Konversationer kan tas över av personal med egna inloggningar och tillgänglighetsstatus.','A staff member can take over a chat using an individual account and availability status.'],
    items: [
      ['Oman keskusteluthreadin luominen asiakkaalle','Egen konversationstråd för kunden','Dedicated conversation thread per customer'],
      ['Keskustelun ottaminen ihmisen haltuun','Mänsklig takeover av konversationen','Human takeover of conversation'],
      ['Botin automaattisten vastausten pysäyttäminen takeoverissa','Stoppar botsvar vid takeover','Stops bot replies during takeover'],
      ['Ihmisen vastauksen lähettäminen verkkosivuchattiin','Skickar mänskligt svar till webbchatten','Sends human reply to website chat'],
      ['Erilliset asiakaspalvelijaprofiilit ja omat kirjautumistunnukset','Separata kundserviceprofiler med egna inloggningar','Separate support-agent profiles with individual logins'],
      ['Asiakaspalvelijan paikalla/poissa-tila','Kundservicemedarbetarens online/offline-status','Support-agent online/offline presence'],
      ['Asiakaspalvelijakohtaiset palvelukielet FI/SV/EN','Servicespråk FI/SV/EN per kundservicemedarbetare','Per-agent FI/SV/EN service languages'],
      ['Kielitaitoon perustuva keskustelujono','Språkbaserad kö för kundkonversationer','Language-skill-based chat routing'],
      ['Pääkäyttäjän mahdollisuus poistaa asiakaspalvelijatili','Administratören kan ta bort ett kundservicekonto','Owner can delete a support-agent account']
    ]
  },
  {
    key: 'insights',
    title: ['Yleiskatsaus ja tilastot','Översikt och statistik','Overview and statistics'],
    intro: ['Yritys näkee mitä asiakkaat kysyvät, missä on puutteita ja miten botti suoriutuu.','Företaget ser vad kunderna frågar, var luckor finns och hur botten presterar.','The business can see what customers ask, where gaps exist and how the bot performs.'],
    items: [
      ['Keskustelujen kokonaismäärän seuranta','Spårning av totalt antal konversationer','Total conversation tracking'],
      ['Suoraan vastattujen keskustelujen prosentti','Andel konversationer besvarade direkt','Direct-answer rate'],
      ['Liidien määrän ja arvioidun arvon seuranta','Spårning av antal leads och uppskattat värde','Lead count and estimated value tracking'],
      ['Viimeisimpien keskustelujen ja aktiivisten asiakastilanteiden näkymä','Vy över senaste konversationer och aktiva kundärenden','Recent conversations and active customer inbox']
    ]
  }
  ,{
    key: 'workspace-assistant',
    title: ['Hallintapaneelin AI Assistant','Kontrollpanelens AI Assistant','Dashboard AI Assistant'],
    intro: ['Löydä oikea toiminto erillisen navigointiavustajan avulla.','Hitta rätt funktion med en separat navigeringsassistent.','Find the right feature with a separate navigation assistant.'],
    items: [['Toimintojen löytäminen ja navigointiohjeet','Hitta funktioner och navigeringshjälp','Feature discovery and navigation guidance']]
  }
];

export const FEATURE_COUNT = FEATURE_GROUPS.reduce((sum, group) => sum + group.items.length, 0);


/** Public catalogue lists current core workflows; legacy access gates remain on the server. */
export const PUBLIC_PLAN_FEATURE_LEVELS = Object.freeze({
  advanced: 0, premium: 1, enterprise: 2
});
const PREMIUM_FEATURES = Object.freeze({});
const ENTERPRISE_FEATURES = Object.freeze({});
export function featureAvailableForPublicPlan(plan,groupKey,index){
  const level=PUBLIC_PLAN_FEATURE_LEVELS[plan];
  if(level===undefined || !FEATURE_GROUPS.find(group=>group.key===groupKey)?.items[index]) return false;
  if(ENTERPRISE_FEATURES[groupKey]?.has(index)) return level>=2;
  if(PREMIUM_FEATURES[groupKey]?.has(index)) return level>=1;
  return true;
}
export function publicPlanFeatureCount(plan){
  return FEATURE_GROUPS.reduce((sum,group)=>
    sum+group.items.filter((_,index)=>featureAvailableForPublicPlan(plan,group.key,index)).length,0);
}
