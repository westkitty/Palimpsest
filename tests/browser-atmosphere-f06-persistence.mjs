import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PALIMPSEST_PLAYWRIGHT_MODULE||'playwright');
const origin=process.env.PALIMPSEST_PREVIEW_URL||'http://127.0.0.1:4173';
const browser=await chromium.launch({headless:true,executablePath:process.env.PALIMPSEST_CHROME_PATH,
  args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:960,height:680},reducedMotion:'reduce'});
  page.setDefaultNavigationTimeout(120000);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(origin+'/folio-vnext.html?folio=6&atmosphere-proof=1',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('meta[name=palimpsest-edition]')?.content.startsWith('paper-atmosphere-'));
  async function expect(era,torn,gap,hasFibres){
    const match=await page.waitForFunction(({era,torn,gap,hasFibres})=>{
      const data=document.querySelector('#stage')?.dataset;
      if(data?.blenderFolio!=='06')return false;
      const native=JSON.parse(data.f06CandidateState||'{}');
      const added=JSON.parse(data.atmosphereProof||'{}').layers?.[2];
      return native.era===era&&native.crossingTorn===torn&&native.tearOpen===gap&&
        native.physicalBlankApertures===4&&added?.torn===torn&&added.open===gap&&
        added.climateHeadingClearance===.82&&
        (hasFibres?added.fibres>0:added.fibres===0);
    },{era,torn,gap,hasFibres},{timeout:45000,polling:100});
    assert.equal(await match.jsonValue(),true);
  }
  const a=async()=>{await page.locator('#stage').focus();await page.keyboard.press('a');};
  await expect('7–30',false,0,false);
  for(const era of ['31–60','61–90']){await a();await expect(era,false,0,false);}
  await a();await expect('91–120',true,1,true);
  await a();await expect('7–30',true,.43,true);
  await page.reload({waitUntil:'domcontentloaded'});await expect('7–30',true,.43,true);
  await page.locator('#reset-study').evaluate(button=>button.click());
  await expect('7–30',false,0,false);
  assert.deepEqual(errors,[]);
  console.log('PASS production F06: four eras, native and Atmosphere tear agree, scar survives reload and clears on Reset Study.');
}finally{await browser.close();}
