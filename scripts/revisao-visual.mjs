import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {chromium} from "playwright";
import AxeBuilder from "@axe-core/playwright";
const base=process.env.REVIEW_URL||"http://127.0.0.1:4173";
const output=process.env.REVIEW_OUTPUT||"/tmp/face-web-review";
await mkdir(output,{recursive:true});
const browser=await chromium.launch();
try{
 for(const colorScheme of ["light","dark"])for(const [width,height] of [[1366,768],[390,844]]){
  const context=await browser.newContext({viewport:{width,height},colorScheme,reducedMotion:"reduce"});
  const page=await context.newPage();
  await page.route("**/v1/demo-requests",route=>route.fulfill({status:202,contentType:"application/json",headers:{"Access-Control-Allow-Origin":"*"},body:'{"status":"received"}'}));
  await page.goto(base,{waitUntil:"networkidle"});
  await page.locator("h1").waitFor();
  const expectedLogo="/face_recognition_logo_"+(colorScheme==="dark"?"escuro":"claro")+".png";
  const asset=await context.request.get(new URL(expectedLogo,base).href);
  assert.equal(asset.status(),200,"PNG da marca indisponível");
  assert.match(asset.headers()["content-type"]||"",/image\/png/);
  const marks=page.locator(".brand-mark");
  assert.equal(await marks.count(),2);
  for(const mark of await marks.all()){
   await mark.scrollIntoViewIfNeeded();
   await mark.evaluate(async img=>{
    try { await img.decode(); }
    catch (error) { throw new Error("Falha ao decodificar marca: "+img.currentSrc+"; "+error.message); }
   });
   assert.equal(await mark.evaluate(i=>i.complete&&i.naturalWidth>0),true);
   assert.equal(new URL(await mark.evaluate(i=>i.currentSrc)).pathname,expectedLogo);
  }
  await page.evaluate(()=>scrollTo(0,0));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.screenshot({path:output+"/"+colorScheme+"-"+width+".png",fullPage:true,animations:"disabled"});
  const result=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
  assert.deepEqual(result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[]);
  await page.locator("a.button").first().focus();assert.equal(await page.locator("a.button").first().evaluate(a=>a===document.activeElement),true);
  await context.close();
 }
}finally{await browser.close();}
