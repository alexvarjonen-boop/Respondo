import test from 'node:test';
import assert from 'node:assert/strict';
import { respondoSiteNavigationAnswer as reply } from '../respondo-site-navigation.mjs';

for (const [lang, trial, after, cancel, install, tax, invoice] of [
  ['fi','Miten 3 päivän kokeilu toimii?','Entä sen jälkeen?','Miten peruutan tilauksen?','Miten saan asennuskoodin?','Sisältääkö hinta ALV:n?','Mistä näen laskut?'],
  ['sv','Hur fungerar den kostnadsfria provperioden?','Och sedan?','Hur säger jag upp abonnemanget?','Var hittar jag installationskoden?','Ingår moms?','Var finns mina fakturor?'],
  ['en','How does the 3-day trial work?','What happens after that?','How do I cancel my subscription?','Where do I find the installation code?','Does the price include VAT?','Where can I see my invoices?']
]) {
  test('public service answers and contextual follow-ups in '+lang,()=>{
    for (const [q,expected] of [[trial,/\b7\b/],[cancel,/Stripe/],[install,/script|skript/i],[tax,/25[.,]5/],[invoice,/Stripe/]]) {
      const result = reply(q,lang);
      assert.match(result.answer,expected,q);
      assert.equal(result.actions.some(a=>a.type==='site_signup'),false,q);
    }
    assert.match(reply(after,lang,undefined,[{question:trial}]).answer,/Stripe/);
    assert.equal(reply(after,lang,undefined,[{question:install}]),null);
  });
}
