import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
const [i18n,app,server,index]=await Promise.all(['public/i18n.js','public/app.js','server.mjs','public/index.html'].map(path=>readFile(new URL(path,root),'utf8')));
function newVisitor(storage=new Map(),publicLocale='',pathname='/'){
  const document={documentElement:{lang:publicLocale||'en'},addEventListener(){},querySelectorAll(){return []},querySelector(selector){return selector==='meta[name="respondo-indexable-language"]'&&publicLocale?{content:publicLocale}:null;}};
  const window={dispatchEvent(){},addEventListener(){}};
  vm.runInNewContext(i18n,{document,window,location:{pathname},navigator:{language:'fi-FI'},localStorage:{getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value)},CustomEvent:class {constructor(type,opts){this.type=type;this.detail=opts?.detail;}}});
  return {i18n:window.RespondoI18n,storage};
}
test('English is the default for a new visitor regardless of Finnish browser locale',()=>{
  const visitor=newVisitor();
  assert.equal(visitor.i18n.language,'en');
  assert.equal(visitor.storage.has('respondo_lang'),false);
});
test('Private dashboard language switches remain persistent and reversible',()=>{
  const visitor=newVisitor(new Map(),'','/app');
  for(const lang of ['fi','sv','en']){
    visitor.i18n.setLanguage(lang);
    assert.equal(newVisitor(visitor.storage,'','/app').i18n.language,lang);
  }
  assert.match(visitor.i18n.languageSelector(),/value="fi"/);
  assert.match(visitor.i18n.languageSelector(),/value="sv"/);
  for(const code of ['en','fi','sv']) assert.ok(app.includes("['"+code+"', '"));
});
test('SSR and cookie consent use the same default language as the client',()=>{
  assert.match(index,/<html lang="en">/);
  const seoLanguageFn = server.match(/function seoLanguageForRequest\(req\) \{[\s\S]*?\n\}/)?.[0] || '';
  assert.ok(seoLanguageFn.includes("if (['fi','sv','en'].includes(value)) return value;"));
  assert.ok(seoLanguageFn.includes("if (pathname !== '/app') return 'en';"));
  assert.ok(seoLanguageFn.trimEnd().endsWith("return 'en';\n}"));
  assert.ok(app.includes("return ['fi','sv','en'].includes(saved) ? saved : 'en';"));
  assert.ok(index.includes('localizeCookieUi(layer);'));
  assert.ok(server.includes('escapeHtml(seo.alternates.en)'));
});

test('Public pages always use English without overwriting the private dashboard preference',()=>{
  const saved=new Map([['respondo_lang','sv']]);
  for(const pathname of ['/','/kirjaudu','/tilaus','/tietosuoja','/brand']){
    for(const lang of ['en','fi','sv']){
      const visitor=newVisitor(saved,lang,pathname);
      assert.equal(visitor.i18n.language,'en');
      assert.equal(visitor.i18n.languageSelector(),'');
      assert.equal(visitor.i18n.setLanguage('fi'),'en');
      assert.equal(visitor.i18n.t('login'),'Log in');
      assert.equal(saved.get('respondo_lang'),'sv');
    }
  }
  assert.equal(newVisitor(saved,'','/app').i18n.language,'sv');
});
