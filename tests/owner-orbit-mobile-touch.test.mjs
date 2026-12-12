import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../public/'+name,import.meta.url),'utf8');
const js=read('workspace-orbit-v28.js'), css=read('workspace-settings-minimal-v55.css');
test('owner touch gestures control selection independently of document scroll',()=>{
  assert.match(js,/const gestureControlled=owner&&phone\(\)/);
  assert.match(js,/pinned\|\|navigationFreeze\|\|gestureControlled/);
  assert.match(js,/!pinned && !navigationFreeze && !gestureControlled/);
  assert.match(js,/if\(owner&&phone\(\)\)\{\s*selectIndex\(\(currentIndex\+direction\+sections.length\)%sections.length\)/);
  assert.match(js,/const capturesTouch=\(\)=>pinned\|\|\(owner&&phone\(\)&&!workspace.hidden&&!orb.hidden\)/);
  assert.match(js,/if\(!capturesTouch\(\) \|\| event.touches.length!==1\)/);
  assert.match(js,/if\(!capturesTouch\(\) \|\| !startTouch\)return/);
  assert.match(js,/moveSection\(dy<0\?1:-1\)/);
  assert.match(js,/if\(phone\(\)\)\{schedule\(\);return;\}/);
});
test('owner mobile menu has no extra scroll track and preserves pinch zoom and cache updates',()=>{
  const mobile=css.slice(css.indexOf('/* Owner mobile orbit:'));
  assert.match(mobile,/height:var\(--rs-owner-stage-height\)!important/);
  assert.match(mobile,/position:relative!important;top:auto!important/);
  assert.match(mobile,/touch-action:pinch-zoom!important;overscroll-behavior:contain!important/);
  assert.match(mobile,/prefers-reduced-motion:reduce/);
  assert.match(read('workspace-continuation-v24.js'),/workspace-orbit-v28\.js\?v=[^']+owner-touch-v2/);
  assert.match(read('app.js'),/workspace-continuation-v24\.js\?v=[^']+owner-touch-v2/);
  assert.match(read('index.html'),/workspace-settings-minimal-v55\.css\?v=[^"]+owner-touch-v2/);
  assert.match(read('index.html'),/app\.js\?v=[^"]+owner-touch-v2/);
});
