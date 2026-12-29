import test from 'node:test';
import assert from 'node:assert/strict';
import {hasOnboardingForm,onboardingPlainText,ONBOARDING_SEND_HINT} from '../public/sales-onboarding-panel.js';
const form={intro:'Hei Anna.\nTäytä tiedot.',sections:[{title:'Perustiedot',why:'Varmistetaan tiedot.',questions:['Aukioloajat?','Puhelin?']},{title:'Liidit',why:'Ohjataan yhteydenotot.',questions:['Vastaanottaja?']}],assets_needed:['Hinnasto','Hyväksytty verkkosivulinkki']};
test('plain text includes ordered sections, reasons, numbered questions and checklist',()=>{
 assert.equal(onboardingPlainText(form),'Hei Anna.\nTäytä tiedot.\n\nPerustiedot\nVarmistetaan tiedot.\n1. Aukioloajat?\n2. Puhelin?\n\nLiidit\nOhjataan yhteydenotot.\n1. Vastaanottaja?\n\nFiles and access needed\n- [ ] Hinnasto\n- [ ] Hyväksytty verkkosivulinkki');
});
test('absent or malformed forms have no copy output',()=>{
 for(const input of [null,{}, {intro:'Hello',sections:[],assets_needed:[]}]){assert.equal(hasOnboardingForm(input),false);assert.equal(onboardingPlainText(input),'');}
 assert.equal(hasOnboardingForm(form),true);
 assert.match(ONBOARDING_SEND_HINT,/AI assistant/);
 assert.doesNotMatch(ONBOARDING_SEND_HINT,/developer|they pay/);
});
