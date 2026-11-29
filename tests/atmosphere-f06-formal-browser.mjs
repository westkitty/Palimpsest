import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
const {chromium,devices}=await import(process.env.PALIMPSEST_PLAYWRIGHT_MODULE||'playwright');
const html=await readFile(process.env.PALIMPSEST_FORMAL_HTML||new URL('../dist/folio-vnext.html',import.meta.url));
assert.ok(html.includes('paper-atmosphere-v1'));
const roster=JSON.parse(await readFile(new URL('../production/atmosphere/f06-formal-roster.json',import.meta.url),'utf8'));
const proof=process.env.PALIMPSEST_PROOF_DIR;
if(proof)await mkdir(proof,{recursive:true});
const server=createServer((req,res)=>{
  if(!req.url.startsWith('/folio-vnext.html')){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html);
});
await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
const target='http://127.0.0.1:'+server.address().port+'/folio-vnext.html?folio=6';
const browser=await chromium.launch({headless:true,executablePath:process.env.PALIMPSEST_CHROME_PATH,
  args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
const errors=[];
const inspect=page=>page.locator('#stage').evaluate(c=>JSON.parse(c.dataset.f06CandidateState||'{}'));
const button=page=>page.getByRole('button',{name:'Formal specimen index'});
const select=(page,kind,value)=>page.locator('#f06-study-'+kind).selectOption(value);
const waitFor=async(page,expected)=>page.waitForFunction(expected=>{
  const s=JSON.parse(document.querySelector('#stage')?.dataset.f06CandidateState||'{}');
  return Object.entries(expected).every(([k,v])=>k.startsWith('formal:')?s.formalStudy?.[k.split(':')[1]]===v:s[k]===v);
},expected,{timeout:60000});
async function boot(opts){
  const p=await browser.newPage({viewport:{width:1360,height:840},...opts});
  p.on('pageerror',e=>errors.push(String(e.stack||e)));
  p.on('console',e=>{if(e.type()==='error'&&!e.text().includes('404'))errors.push(e.text());});
  await p.goto(target,{waitUntil:'domcontentloaded',timeout:40000});
  await waitFor(p,{specimenId:'003',formalStudy:null});
  return p;
}
const capture=async(p,name)=>{if(proof)await p.screenshot({path:join(proof,name+'.png'),timeout:90000});};
try{
  const p=await boot({reducedMotion:'reduce'});
  await capture(p,'f06-campaign-arrival');
  await button(p).click();
  let domain='';
  const checked=[];
  for(const spec of roster){
    if(spec.domain!==domain){domain=spec.domain;await select(p,'domain',domain);}
    await select(p,'entry',spec.id);
    await waitFor(p,{'formal:id':spec.id,'formal:domain':spec.domain,'formal:count':35});
    const q=(await inspect(p)).formalStudy;
    assert.ok(q.triangles>100&&q.scale>0&&q.contactY===0,spec.id);
    assert.ok(q.bounds.max.every((x,i)=>x>q.bounds.min[i]),spec.id+' supports a genuine volume');
    assert.ok(q.disposals>=checked.length,spec.id+' previous renderer resources disposed');
    checked.push(q);
    if(proof)await capture(p,spec.id);
  }
  await select(p,'domain','Telluric');
  await select(p,'entry','earthbinder');
  await waitFor(p,{'formal:id':'earthbinder','formal:form':'geologic'});
  await select(p,'form','volcanic');
  await waitFor(p,{'formal:form':'volcanic'});
  await capture(p,'earthbinder-volcanic');
  for(const view of ['front','right','rear','left','three-quarter']){
    await select(p,'view',view);await waitFor(p,{'formal:view':view});
    await capture(p,'earthbinder-volcanic-'+view);
  }
  await p.locator('#stage').focus();
  await p.keyboard.press('a');await waitFor(p,{era:'31–60',ledgerEra:'31–60','formal:id':'earthbinder'});
  await p.keyboard.press('c');await waitFor(p,{cFrame:111,physicalBlankApertures:4,'formal:id':'earthbinder'});
  await button(p).click();
  await waitFor(p,{formalStudy:null,specimenId:'003'});
  await p.locator('#stage').focus();await p.keyboard.press('b');await waitFor(p,{specimenId:'004',formalStudy:null});
  await p.keyboard.press('ArrowRight');await p.waitForFunction(()=>document.getElementById('f06-formal-study')?.hidden);
  await p.keyboard.press('ArrowLeft');await waitFor(p,{specimenId:'004',formalStudy:null,era:'31–60',cFrame:111});
  await p.reload({waitUntil:'domcontentloaded'});
  await waitFor(p,{specimenId:'004',formalStudy:null,era:'31–60',cFrame:111});
  await p.close();
  const mobile=await boot({...devices['Pixel 7'],reducedMotion:'reduce'});
  await button(mobile).tap();
  await select(mobile,'domain','Umbral');await select(mobile,'entry','void-glass');
  await waitFor(mobile,{'formal:id':'void-glass'});await capture(mobile,'f06-mobile-void-glass');
  await mobile.close();
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({status:'PASS',count:checked.length,models:checked.map(({id,triangles,scale,disposals})=>({id,triangles,scale,disposals})),motion:'reduced browser + direct geometry tests; true-motion sequence requires separate capture'},null,2));
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
