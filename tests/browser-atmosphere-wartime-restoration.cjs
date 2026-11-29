// Built production page, not the Vite development or classic renderer.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PALIMPSEST_PLAYWRIGHT||'playwright');
const base=(process.env.PALIMPSEST_PREVIEW_URL||'http://127.0.0.1:8793')+'/folio-vnext.html';
const proof=process.env.PALIMPSEST_PROOF_DIR;
const focus=process.env.PALIMPSEST_WARTIME_FOCUS;
const timeout=Number(process.env.PALIMPSEST_WARTIME_TIMEOUT_MS)||125000;
const viewportScale=Number(process.env.PALIMPSEST_WARTIME_VIEWPORT_SCALE)||1;
if(proof)fs.mkdirSync(proof,{recursive:true});
const read=(f)=>JSON.parse(document.querySelector('#stage')?.dataset['f0'+f+'CandidateState']||'null');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.PALIMPSEST_CHROME_PATH,
   args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 const errors=[];
 try {
  for(const [folio,label,w,h,reduced] of [[5,'desktop',980,680,false],[8,'desktop',980,680,false],[8,'portrait',412,830,true]]){
   if(focus&&!focus.split(',').includes(`${folio}-${label}`))continue;
   const page=await browser.newPage({viewport:{width:Math.round(w*(reduced?1:viewportScale)),height:Math.round(h*(reduced?1:viewportScale))},hasTouch:reduced,reducedMotion:reduced?'reduce':'no-preference'});
   page.on('pageerror',e=>errors.push(String(e)));
   page.on('console',m=>{if(m.type()==='error'&&!m.text().startsWith('Failed to load resource:'))errors.push(m.text());});
   const cdp=await page.context().newCDPSession(page);
   await page.addInitScript(()=>{
    const records=[];
    const native=window.requestAnimationFrame.bind(window);
    window.wartimeFrames=records;
    window.requestAnimationFrame=callback=>native(now=>{
     callback(now);
     const d=document.querySelector('#stage')?.dataset;
     const text=d?.f05CandidateState||d?.f08CandidateState;
     if(text){
      const row=JSON.parse(text);
      records.push(d.f05CandidateState?[row.formation,row.nativeLineFrame,row.ringAnchor,row.planetPhase,row.orbitalPhase,row.sequence?.phase,row.sequence?.drain]
        :[row.portalCue,row.plasma,row.authoredFrames,row.thresholdResponse?.foldAngles,row.hookshotTraffic?.crossings]);
      if(records.length>1200)records.splice(0,200);
     }
    });
   });
   await page.goto(base+'?folio='+folio+'&atmosphere-proof=1',{timeout:45000,waitUntil:'domcontentloaded'});
   await page.waitForFunction(f=>{
     const d=document.querySelector('#stage')?.dataset;
     return d?.blenderFolio==='0'+f&&Boolean(d['f0'+f+'CandidateState']);
   },folio,{timeout:65000,polling:100});
   assert.equal(await page.locator('meta[name="palimpsest-edition"]').getAttribute('content'),'paper-atmosphere-v1');
   const stage=page.locator('#stage');
   const key=async k=>{await stage.focus();await page.keyboard.press(k);};
   const wait=async (predicate,arg)=>{
    try{return await page.waitForFunction(predicate,arg,{timeout,polling:140});}
    catch(error){
     const state=await page.evaluate(read,folio).catch(()=>null);
     throw new Error(`F${folio} ${label} timed out; current state: ${JSON.stringify(state)}`,{cause:error});
    }
   };
   const shot=async name=>{
    if(!proof)return;
    const {data}=await cdp.send('Page.captureScreenshot',{format:'png',fromSurface:true});
    fs.writeFileSync(path.join(proof,`F${folio}-${label}-${name}.png`),Buffer.from(data,'base64'));
   };
   await shot('arrival');
   if(folio===5){
    const arrival=await page.evaluate(read,folio);
    assert.deepEqual(arrival.ringAnchor.map(v=>+v.toFixed(2)),[0,-1.34]);
    assert.equal(arrival.ring,false);assert.equal(arrival.step,0);
    assert.equal(arrival.sequence.phase,'living');assert.equal(arrival.sequence.drain,0);
    assert.equal(arrival.sequence.center[0],0);
    assert.ok(arrival.sequence.stations[0][0]<-2.5&&arrival.sequence.stations[3][0]>2.5);
    assert.ok(arrival.workerFront[0][0]<0&&arrival.workerFront[1][0]>0,'two native leads remain on opposite sides of the gutter');
    await key('a');
    await wait(()=>{const d=JSON.parse(document.querySelector('#stage').dataset.f05CandidateState);return d.formation>.10&&d.formation<.95;});
    await shot('assembly');
    await wait(()=>JSON.parse(document.querySelector('#stage').dataset.f05CandidateState).formation===1);
    await shot('ring-closed');
    const replay=await page.evaluate(()=>window.wartimeFrames);
    for(const phase of ['living','intake','drawdown','extrusion','dispatch','binding','bound'])
      assert.ok(replay.some(r=>r[5]===phase),'actual replay includes '+phase);
    const played=await page.evaluate(read,5);
    assert.equal(played.sequence.spent,true);assert.equal(played.sequence.crystalCount,22);
    await key('a');
    await wait(()=>JSON.parse(document.querySelector('#stage').dataset.f05CandidateState).sequence.phase==='living');
    const targets=[.21,.63,.92,1];
    for(let n=1;n<=4;n++){
     await key('b');await wait(({n,drain})=>{
       const d=JSON.parse(document.querySelector('#stage').dataset.f05CandidateState);
       return d.step===n&&Math.abs(d.sequence.drain-drain)<.001&&(n<4||d.formation===1);
     },{n,drain:targets[n-1]});
     const manual=await page.evaluate(read,5);
     assert.equal(manual.ring,n===4);
     await shot('factory-'+n);
    }
    await key('c');await wait(()=>JSON.parse(document.querySelector('#stage').dataset.f05CandidateState).record);
    await shot('both-evidence-leaves');
    const finished=await page.evaluate(read,5);
    assert.ok(finished.planetPhase>arrival.planetPhase&&finished.orbitalPhase>arrival.orbitalPhase);
    assert.deepEqual(finished.ringAnchor,arrival.ringAnchor);
    await key('a');await wait(()=>JSON.parse(document.querySelector('#stage').dataset.f05CandidateState).sequence.phase==='bound');
    assert.equal((await page.evaluate(read,5)).sequence.drain,1,'A cannot override a manually commissioned ring');
    await page.reload();
    await wait(()=>JSON.parse(document.querySelector('#stage')?.dataset.f05CandidateState||'null')?.formation===1);
    assert.deepEqual((await page.evaluate(read,5)).ringAnchor,arrival.ringAnchor);
   }else{
    const d0=await page.evaluate(read,8);
    assert.equal(d0.rings,20);assert.equal(d0.plasma,0);assert.equal(d0.comparison,'intact');
    await key('a');await wait(()=>JSON.parse(document.querySelector('#stage').dataset.f08CandidateState).portalCue==='settled');
    await shot('A-only');
    const a=await page.evaluate(read,8);
    assert.deepEqual(a.authoredFrames,{A:40,B:1,C:1});
    assert.equal(a.comparison,'intact');
    if(!reduced){
     const data=await page.evaluate(()=>window.wartimeFrames);
     const stages=[...new Set(data.map(row=>row[0]))];
     for(const name of ['first-shutter','second-shutter','open-dark','collar','rim','ignition','settled'])assert.ok(stages.includes(name),`captured ${name}: ${stages}`);
     assert.ok(data.filter(row=>row[1]===0).every(row=>row[3]?.every(x=>x===.1)!==false),'all threshold hinges remain still before ignition');
     await wait(()=>JSON.parse(document.querySelector('#stage').dataset.f08CandidateState).hookshotTraffic.crossings>=1);
    }
    await key('b');await wait(()=>JSON.parse(document.querySelector('#stage').dataset.f08CandidateState).authoredFrames.B===88);
    await key('a');await wait(()=>{const d=JSON.parse(document.querySelector('#stage').dataset.f08CandidateState);return d.plasma===0&&d.authoredFrames.A===1;});
    const b=await page.evaluate(read,8);
    assert.equal(b.comparison,'fractured');assert.deepEqual(b.authoredFrames,{A:1,B:88,C:1});
    await shot('B-only');
    await key('c');await wait(()=>JSON.parse(document.querySelector('#stage').dataset.f08CandidateState).authoredFrames.C===153);
    const c=await page.evaluate(read,8);assert.deepEqual(c.leafFrames,[153,153,153,153]);assert.equal(c.rings,20);assert.equal(c.plasma,0);
    await shot('B-and-C-independent-of-A');
   }
   if(proof)fs.writeFileSync(path.join(proof,`F${folio}-${label}.json`),JSON.stringify(await page.evaluate(()=>window.wartimeFrames),null,2));
   console.log(`PASS production F${folio} ${label}`);
   await page.close();
  }
  assert.ok(!focus||/^(5-desktop|8-desktop|8-portrait)(,(5-desktop|8-desktop|8-portrait))*$/.test(focus),'unknown focus scenario');
  assert.deepEqual(errors,[]);
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
