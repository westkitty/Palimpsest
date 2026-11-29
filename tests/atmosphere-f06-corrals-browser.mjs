import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
const {chromium,devices}=await import(process.env.PALIMPSEST_PLAYWRIGHT_MODULE||'playwright');
const html=await readFile(process.env.PALIMPSEST_FORMAL_HTML||new URL('../dist/folio-vnext.html',import.meta.url));
const roster=JSON.parse(await readFile(new URL('../production/atmosphere/f06-formal-roster.json',import.meta.url),'utf8'));
const out=process.env.PALIMPSEST_PROOF_DIR;
if(out)await mkdir(out,{recursive:true});
const server=createServer((req,res)=>{
  if(!req.url.startsWith('/folio-vnext.html'))return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html);
});
await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
const route='http://127.0.0.1:'+server.address().port+'/folio-vnext.html?folio=6&f06-corral-proof=1';
let browser;
const paper=page=>page.locator('#stage');
const wait=async(page,expected)=>page.waitForFunction(expected=>{
  let state=JSON.parse(document.querySelector('#stage')?.dataset.f06CandidateState||'{}');
  return Object.entries(expected).every(([k,v])=>k.startsWith('formal:')?state.formalStudy?.[k.split(':')[1]]===v:state[k]===v);
},expected,{timeout:55000,polling:200});
const cap=(page,name)=>out?page.screenshot({path:join(out,name+'.png'),timeout:65000}):Promise.resolve();
const scenes={},errorLog=[];
async function audit(page,kind){
  const {summary,entries}=await page.evaluate(()=>({
    summary:JSON.parse(document.querySelector('#stage').dataset.f06CandidateState).formalCorrals,entries:window.__palF06Corrals(),
  }));
  assert.equal(summary.count,35);
  assert.deepEqual(summary.rankCounts,[7,7,7,7,7]);
  assert.equal(summary.draws,5);
  assert.equal(summary.numbered,false);
  assert.equal(summary.physicalStock,true);
  assert.deepEqual(entries.map(r=>r.id),roster.map(r=>r.id));
  assert.equal(entries.reduce((v,r)=>v+r.triangles,0),summary.triangles);
  for(const record of entries){
    assert.ok(record.inFrame,kind+' clipped '+record.id);
    assert.ok(record.visible>=10,kind+' creature occluded '+JSON.stringify(record));
    assert.ok(record.cssWidth>=(kind==='phone'?13:26)&&record.cssHeight>=(kind==='phone'?7:10),kind+' below reading scale '+record.id);
  }
  scenes[kind]={summary,entries};
}
try{
  browser=await chromium.launch({headless:true,executablePath:process.env.PALIMPSEST_CHROME_PATH,
    args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
  async function boot(opts){
    const p=await browser.newPage({...opts,reducedMotion:'reduce'});
    p.on('pageerror',e=>errorLog.push(String(e.stack||e)));
    await p.goto(route,{waitUntil:'domcontentloaded',timeout:55000});
    await wait(p,{specimenId:'003',formalStudy:null,era:'7–30',cFrame:69});
    await p.waitForFunction(()=>typeof window.__palF06Corrals==='function',{},{timeout:30000,polling:200});
    return p;
  }
  const desktop=await boot({viewport:{width:1360,height:840}});
  await audit(desktop,'desktop');await cap(desktop,'F06-desktop-all-35');
  const stage=paper(desktop);
  await stage.focus();
  await desktop.keyboard.press('a');await wait(desktop,{era:'31–60',ledgerEra:'31–60'});
  await desktop.keyboard.press('b');await wait(desktop,{specimenId:'004'});
  await desktop.keyboard.press('c');await wait(desktop,{cFrame:111,physicalBlankApertures:4});
  const selector=desktop.getByRole('button',{name:'Formal specimen index'});
  await selector.click({timeout:45000});
  await desktop.locator('#f06-study-domain').selectOption('Umbral');
  await desktop.locator('#f06-study-entry').selectOption('fear-monolith');
  await wait(desktop,{'formal:id':'fear-monolith',specimenId:'004',cFrame:111});
  await audit(desktop,'index-open-and-ledger-extended');await cap(desktop,'F06-index-open-and-ledger-extended');
  await selector.click({timeout:45000});await wait(desktop,{specimenId:'004',formalStudy:null});
  await stage.focus();await desktop.keyboard.press('ArrowRight');
  await desktop.waitForFunction(()=>document.querySelector('#folio-progress')?.textContent.includes('F07 / F12')&&!window.__palF06Corrals,{},{timeout:55000,polling:200});
  await desktop.keyboard.press('ArrowLeft');await wait(desktop,{specimenId:'004',formalStudy:null,cFrame:111});
  await desktop.waitForFunction(()=>typeof window.__palF06Corrals==='function',{},{timeout:55000,polling:200});
  await audit(desktop,'returned');await desktop.close();
  const phone=await boot(devices['Pixel 7']);await audit(phone,'phone');await cap(phone,'F06-phone-all-35');await phone.close();
  assert.deepEqual(errorLog,[]);
  const proof={status:'PASS',sha256:createHash('sha256').update(html).digest('hex'),scenes,errorLog};
  if(out)await writeFile(join(out,'f06-corrals-proof.json'),JSON.stringify(proof,null,2)+'\n');
  console.log('PASS same-frame 35 actual bodies · five physical unnumbered ranks · desktop and phone · index, campaign, chronology, ledger and re-entry intact · '+proof.sha256);
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
