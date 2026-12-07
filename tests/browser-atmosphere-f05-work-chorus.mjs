import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const {chromium}=await import(process.env.PALIMPSEST_PLAYWRIGHT_MODULE||'playwright');
const html=await readFile(process.env.PALIMPSEST_F05_HTML||new URL('../dist/folio-vnext.html',import.meta.url));
const server=createServer((rq,res)=>res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html));
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port+'/folio-vnext.html?folio=5&atmosphere-proof=1';
const proof=process.env.PALIMPSEST_PROOF_DIR;
if(proof)await mkdir(proof,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.PALIMPSEST_CHROME_PATH,
  args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
const errors=[];
const evidence={};
try {
  const options={viewport:{width:1200,height:820}};
  const reduced=await browser.newPage({...options,reducedMotion:'reduce'});
  reduced.on('pageerror',e=>errors.push(e.message));
  const ready=async(page,phase)=>{
    await page.waitForFunction(phase=>{
      const d=document.querySelector('#stage')?.dataset;
      const p=JSON.parse(d?.atmosphereProof||'{}').layers?.[4];
      const s=JSON.parse(d?.f05CandidateState||'{}');
      return p?.mounted===35&&p.inCamera===35&&p.auditPhase===phase&&p.occlusion?.length===35&&s.sequence?.phase===phase;
    },phase,{timeout:90000,polling:180});
    const p=await page.evaluate(()=>JSON.parse(document.querySelector('#stage').dataset.atmosphereProof).layers[4]);
    assert.equal(p.push,0);assert.equal(p.synchronized,true);
    for(const row of p.occlusion)assert.ok(row.seen>=5,'Blocked performer: '+JSON.stringify(row));
    evidence[phase]=p;
    if(proof)await reduced.screenshot({path:join(proof,'F05-'+phase+'-all-35.png'),timeout:90000});
  };
  await reduced.goto(base+'&work-visibility-proof=1',{waitUntil:'domcontentloaded',timeout:60000});
  await ready(reduced,'living');
  const record=reduced.locator('#f05-individual-record');
  assert.equal(await record.getAttribute('hidden'),null);
  assert.equal(await record.locator('summary').textContent(),'Before the Ring');
  await reduced.locator('#stage').focus();
  for(let step=1;step<=4;step++){
    await reduced.keyboard.press('b');
    await reduced.waitForFunction(x=>JSON.parse(document.querySelector('#stage').dataset.f05CandidateState||'{}').step===x&&document.querySelector('#f05-individual-record').dataset.stage===String(x),step,{timeout:45000,polling:150});
  }
  await ready(reduced,'bound');
  assert.equal(await record.locator('summary').textContent(),'IV · What the Ring leaves out');
  assert.match(await record.locator('p').textContent(),/not a witness account/);
  await reduced.close();

  const animated=await browser.newPage({...options,reducedMotion:'no-preference'});
  animated.on('pageerror',e=>errors.push(e.message));
  await animated.goto(base,{waitUntil:'domcontentloaded',timeout:60000});
  for(const direction of [1,-1]){
    const sample=await animated.waitForFunction(direction=>{
      const p=JSON.parse(document.querySelector('#stage')?.dataset.atmosphereProof||'{}').layers?.[4];
      return p?.mounted===35&&p.inCamera===35&&p.synchronized&&p.push*direction>.45?p:false;
    },direction,{timeout:90000,polling:140});
    const sampled=await sample.jsonValue();
    assert.equal(new Set(sampled.gestures.map(g=>JSON.stringify([g.yaw,g.scale,g.roll]))).size,35);
    evidence['motion-'+direction]=sampled;
  }
  assert.deepEqual(errors,[]);
  if(proof)await writeFile(join(proof,'F05-chorus.json'),JSON.stringify(evidence,null,2)+'\n');
  console.log('PASS F05 · all 35 body silhouettes visible at beginning and completed ring · one shared work beat · reduced motion still');
}finally{
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
