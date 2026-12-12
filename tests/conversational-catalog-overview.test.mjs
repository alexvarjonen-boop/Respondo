import test from 'node:test';
import assert from 'node:assert/strict';
import { conversationalCatalogQuestion, naturalCatalogOverview } from '../server.mjs';

test('ordinary store discovery is eligible for natural composition in all three languages',()=>{
 for(const question of ['mitä teette','Mitä myytte?','What do you sell?','Vad säljer ni?']) assert.equal(conversationalCatalogQuestion(question),true,question);
 for(const question of ['Mitä myytte ja mitä se maksaa?','Onko puttereita varastossa?','Listaa tuotteet','What do you sell for under €50?','Vad kostar det?','Mitä toimitus maksaa?']) assert.equal(conversationalCatalogQuestion(question),false,question);
});
test('fallback answers are natural, without bullet lists or invented stock, prices and links',()=>{
 const fi=naturalCatalogOverview(['Putterit','Mailansuojat','Gripit','Pyyhkeet','Personointi ja kustomointi'],'fi','golfvarusteita');
 assert.equal(fi,'Myymme golfvarusteita, kuten puttereita, mailansuojia, grippejä ja pyyhkeitä. Tarjoamme myös personointia ja kustomointia.');
 assert.equal(naturalCatalogOverview(['Putters','Grips'],'en','golf equipment'),'We sell golf equipment, such as putters and grips.');
 assert.equal(naturalCatalogOverview(['Putters','Grepp'],'sv','golfutrustning'),'Vi säljer golfutrustning, som putters och grepp.');
 assert.equal(naturalCatalogOverview(['Alpha Pro'],'fi'),'Valikoimaamme kuuluvat esimerkiksi Alpha Pro.');
 assert.equal(naturalCatalogOverview([]),'');
});
