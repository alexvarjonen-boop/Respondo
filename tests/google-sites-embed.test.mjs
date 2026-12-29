import test from 'node:test';
import assert from 'node:assert/strict';
import {isGoogleSitesWebsite,googleSitesIframeHost,widgetOriginAllowed,googleSitesFrameForRequest,googleSitesInstallAuthorized} from '../server.mjs';

const website='https://sites.google.com/view/viheri';
const origin='https://1457130292-atari-embeds.googleusercontent.com';
const tenant={website,slug:'viheri',google_sites_embed_host:'1457130292-atari-embeds.googleusercontent.com'};
const req=(value)=>({headers:{origin:value}});

test('recognizes published Google Sites URLs',()=>{
  assert.equal(isGoogleSitesWebsite(website),true);
  assert.equal(isGoogleSitesWebsite('https://sites.google.com/'),false);
  assert.equal(isGoogleSitesWebsite('https://example.org/viheri'),false);
  assert.equal(isGoogleSitesWebsite('https://sites.google.com/example.org/viheri/home'),true);
  assert.equal(isGoogleSitesWebsite('https://sites.google.com/d/abc/edit'),false);
  assert.equal(isGoogleSitesWebsite('https://sites.google.com/view/viheri/edit'),false);
  assert.equal(isGoogleSitesWebsite('https://sites.google.com.attacker.example/view/viheri'),false);
});
test('recognizes Google Sites embedded content address',()=>{
  assert.equal(googleSitesIframeHost(origin),tenant.google_sites_embed_host);
  assert.equal(googleSitesIframeHost('https://googleusercontent.com'),'');
});
test('approves only the specific owner-selected embedded content address',()=>{
  assert.equal(widgetOriginAllowed(req(origin),tenant),true);
  assert.equal(widgetOriginAllowed(req('https://other-atari-embeds.googleusercontent.com'),tenant),false);
  assert.equal(widgetOriginAllowed(req(origin),{...tenant,google_sites_embed_host:''}),false);
  assert.equal(widgetOriginAllowed(req(origin),{...tenant,website:'https://store.example.fi'}),false);
});
test('existing ordinary website embedding remains supported',()=>{
  const shop={slug:'shop',website:'https://store.example.fi'};
  assert.equal(widgetOriginAllowed(req('https://store.example.fi'),shop),true);
  assert.equal(widgetOriginAllowed(req(origin),shop),false);
});
test('Google Sites dashboard generates and embeds a tenant-specific installation key',async()=>{
  const {readFile}=await import('node:fs/promises');
  const app=await readFile(new URL('../public/app.js',import.meta.url),'utf8');
  const widget=await readFile(new URL('../public/widget.js',import.meta.url),'utf8');
  assert.match(app,/createGoogleSitesKey/);
  assert.match(app,/google_sites_install_key/);
  assert.match(app,/data-sites-key/);
  assert.ok(app.includes("html=html.replace('></script>'"),'the key must be written inside the opening script tag');
  assert.match(widget,/googleSitesKey/);
  assert.match(widget,/sitesKey=/);
  assert.match(widget,/googleFrame=/);
});

test('Google Sites installation key authenticates null-origin sandbox and rejects copied code on normal sites',()=>{
  const key='f'.repeat(48);
  const site={...tenant,google_sites_install_key:key};
  const frameHost=new URL(origin).hostname;
  const opaque={headers:{origin:'null'},query:{sitesKey:key,googleFrame:frameHost}};
  assert.equal(googleSitesFrameForRequest(opaque),frameHost);
  assert.equal(googleSitesInstallAuthorized(opaque,site),true);
  assert.equal(googleSitesInstallAuthorized({...opaque,query:{...opaque.query,sitesKey:'a'.repeat(48)}},site),false);
  assert.equal(googleSitesInstallAuthorized({headers:{origin:'https://attacker.example'},query:opaque.query},site),false);
  assert.equal(googleSitesInstallAuthorized(opaque,{...site,website:'https://normal.example.fi'}),false);
  assert.equal(googleSitesInstallAuthorized({headers:{origin:'null'},query:{sitesKey:key,googleFrame:'attacker.example'}},site),false);
});

test('install panel accepts published Sites URL directly and styles dark license cards', async()=>{
  const {readFile}=await import('node:fs/promises');
  const app=await readFile(new URL('../public/app.js',import.meta.url),'utf8');
  const css=await readFile(new URL('../public/install-contrast-v1.css',import.meta.url),'utf8');
  const index=await readFile(new URL('../public/index.html',import.meta.url),'utf8');
  assert.match(app,/id="googleSitesWebsite"/);
  assert.match(app,/body:JSON\.stringify\(\{website\}\)/);
  assert.match(css,/#app #install\.install-panel \.license-lock\s*\{/);
  assert.match(css,/background:#202329!important;color:#f5f7fa!important/);
  assert.match(index,/install-contrast-v1\.css/);
});
