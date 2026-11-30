// The marketing assistant answers service questions before interpreting navigation words.
import { publicFaqAnswer, namedFaqQuestions } from './respondo-faq.mjs';

const normalize = text => String(text ?? '').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

const exactQuestions = new Map(namedFaqQuestions().map(([question, id]) => [normalize(question), id]));

const trial = /\b(?:trial|kokeilu\w*|provperiod\w*)\b/;
const cancel = /\b(?:peru(?:a|n|u\w*)|lopett\w*|cancel\w*|sag(?:a|er|s)? (?:jag |man )?upp|avslut\w*)\b/;
const subscription = /\b(?:subscription|plan|respondo\w*|tilau\w*|tilat\w*|abonnemang\w*)\b/;
const rules = [
  ['password', /(?:unoh|palaut|forgot|reset|glom|aterstall).*?(?:salasan|password|losenord)|(?:salasan|password|losenord).*?(?:hukassa|palaut|reset)/],
  ['tax', /\b(?:alv|arvonlisavero\w*|vat|moms\w*)\b/],
  ['invoices', /\b(?:laskut|laskuni|invoices?|fakturorna|mina fakturor)\b/],
  ['card-change', /(?:vaih\w*|muut\w*|change|update|byt\w*|andra).*?(?:kort\w*|card|payment method|maksutapa\w*|betalningsmetod)/],
  ['renewal', /uusiutu\w*|renew automatically|automatically renew|fornyas/],
  ['after-cancel', /perumisen jalkeen|peruutuksen jalkeen|after (?:i |you )?cancel|efter uppsagning/],
  ['install', /asennuskood|installationskod|installation code|embed (?:code|the bot)|bot(?:ti|in) (?:lisataan|omalle sivustolle)|lagger jag botten|installerar jag botten/],
  ['setup', /miten respondo otetaan kayttoon|how do i set up respondo|hur kommer jag igang med respondo/],
  ['uncertainty', /valttaa virheellisia vastauksia|avoid unreliable answers|undviker botten osakra svar/],
  ['reply-language', /vaihtaa kielta|switch languages|byta sprak/],
  ['knowledge', /miten respondo vastaa kysymyksiin|how does respondo answer questions|hur svarar respondo pa fragor/],
  ['overview', /miten botti toimii|how does the bot work|hur fungerar botten/],
  ['privacy', /kasittelee asiakastietoja|handle customer information|hanterar respondo kunduppgifter/]
];

export function serviceQuestionAnswer(message, language, history = []) {
  const q = normalize(message);
  const previous = normalize(history.at(-1)?.question).slice(0,1200);
  const refersToTrial = trial.test(q) || (trial.test(previous) &&
    /^(?:enta sitten|enta sen jalkeen|mita sen jalkeen|what happens (?:then|afterwards|after that)|och (?:sen|sedan)|vad hander sen|(?:can i|voinko|kan jag) .{0,15}(?:cancel|perua|saga upp))$/.test(q));
  let id = exactQuestions.get(q) ?? rules.find(([, pattern]) => pattern.test(q))?.[0];
  if (!id && cancel.test(q) && (refersToTrial || subscription.test(q))) {
    id = refersToTrial ? 'cancel-trial' : 'cancel';
  }
  if (!id && refersToTrial && !/\b(?:aloita|starta|start|begin)\b/.test(q)) id = 'trial-billing';
  if (!id && /\b(?:vuositilau\w*|vuosihinta|arsabonnemang\w*|yearly (?:plan|subscription)|annual (?:plan|subscription))\b/.test(q)) id = 'yearly-price';
  if (!id) return null;
  const answer = publicFaqAnswer(id, language);
  if (id !== 'trial-billing') return answer;
  return {fi:'Kokeilu kestää 3 päivää. ',sv:'Provperioden är 3 dagar. ',en:'The trial lasts 3 days. '}[language] + answer;
}
