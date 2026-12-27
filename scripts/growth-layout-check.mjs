import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {home} from '../owner-growth-view.mjs';
const dir=await mkdtemp(join(tmpdir(),'respondo-growth-layout-'));
try{
 const css=await readFile(new URL('../public/owner-growth.css',import.meta.url),'utf8');
 // Measure real CSS layout after load, at mobile and desktop viewport widths.
 const measure='<script>onload=()=>{const cards=[...document.querySelectorAll("nav .card")];const r=cards.map(c=>c.getBoundingClientRect());const good=r.length===8 && r.every((v,i)=>Math.abs(v.height-r[0].height)<1 && Math.abs(v.width-r[0].width)<1 && Math.abs(v.x-r[i%2].x)<1 && (i<2||v.top>r[i-2].top)) && r[0].top===r[1].top && r[1].x>r[0].right && document.documentElement.scrollWidth<=innerWidth;document.body.dataset.layout=good?"pass":"fail"}</script>';
 const file=join(dir,'growth.html');await writeFile(file,home().replace('<link rel="stylesheet" href="/owner-growth.css">','<style>'+css+'</style>').replace('</body>',measure+'</body>'));
 for(const width of [390,1280]){
  const html=execFileSync(process.env.CHROME_BIN||'google-chrome',['--headless','--disable-background-networking','--no-first-run','--disable-dev-shm-usage','--user-data-dir='+join(dir,'profile-'+width),'--window-size='+width+',900','--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:30000});
  assert.match(html,/<body data-layout="pass">/,'Growth layout at '+width+'px');
 }
}finally{await rm(dir,{recursive:true,force:true});}
